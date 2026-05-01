import os
import math
import uuid
import asyncio
import requests
import nest_asyncio
import edge_tts
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()
nest_asyncio.apply()

THAILLM_API_KEY = os.getenv("THAILLM_API_KEY", "")
TYPHOON_ENDPOINT = "http://thaillm.or.th/api/typhoon/v1/chat/completions"

OVERPASS_URL = "https://overpass-api.de/api/interpreter"

AUDIO_DIR = Path(__file__).parent / "static" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

TTS_VOICES = {
    "en": "en-US-JennyNeural",
    "zh": "zh-CN-XiaoxiaoNeural",
}

# ─── Haversine ────────────────────────────────────────────────────────────────

def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371.0
    lat1, lon1, lat2, lon2 = map(math.radians, [lat1, lon1, lat2, lon2])
    dlat, dlon = lat2 - lat1, lon2 - lon1
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# ─── Overpass — nearby historic / tourism sites ───────────────────────────────

def fetch_nearby_places(lat: float, lng: float, radius: int = 5000) -> list[dict]:
    query = f"""
[out:json][timeout:25];
(
  node["historic"](around:{radius},{lat},{lng});
  way["historic"](around:{radius},{lat},{lng});
  node["tourism"="attraction"](around:{radius},{lat},{lng});
  node["amenity"="place_of_worship"]["religion"="buddhist"](around:{radius},{lat},{lng});
);
out center tags;
"""
    try:
        resp = requests.post(OVERPASS_URL, data={"data": query}, timeout=30)
        resp.raise_for_status()
        elements = resp.json().get("elements", [])
    except Exception:
        elements = []

    places: list[dict] = []
    seen_names: set[str] = set()

    for el in elements:
        tags = el.get("tags", {})
        name = tags.get("name:en") or tags.get("name") or tags.get("name:th") or ""
        if not name or name in seen_names:
            continue
        seen_names.add(name)

        # derive lat/lng — nodes have direct coords, ways have center
        p_lat = el.get("lat") or (el.get("center") or {}).get("lat")
        p_lng = el.get("lon") or (el.get("center") or {}).get("lon")
        if p_lat is None or p_lng is None:
            continue

        dist = haversine(lat, lng, float(p_lat), float(p_lng))
        place_type = (
            tags.get("historic")
            or tags.get("tourism")
            or tags.get("amenity")
            or "attraction"
        )
        description_th = (
            tags.get("description:th")
            or tags.get("description")
            or tags.get("wikipedia")
            or ""
        )

        places.append(
            {
                "id": str(el.get("id", uuid.uuid4())),
                "name": name,
                "name_th": tags.get("name:th") or tags.get("name") or name,
                "lat": float(p_lat),
                "lng": float(p_lng),
                "type": place_type,
                "distance_km": round(dist, 3),
                "description_th": description_th,
                "tags": {
                    k: v
                    for k, v in tags.items()
                    if k in ("wikipedia", "wikidata", "website", "heritage")
                },
            }
        )

    places.sort(key=lambda x: x["distance_km"])
    return places[:20]


# ─── LLM story generation ─────────────────────────────────────────────────────

STORY_PROMPTS = {
    "en": (
        "You are an engaging travel storyteller for international tourists visiting Thailand. "
        "Based on the following information about a historical/cultural site, write a vivid and "
        "captivating 2-3 paragraph narrative in English. Focus on history, cultural significance, "
        "and what makes this place special. Be warm, inviting, and educational.\n\n"
        "Place: {name}\nInformation: {info}\n\n"
        "Write the story now:"
    ),
    "zh": (
        "你是一位为来泰国旅游的国际游客服务的旅行故事讲述者。"
        "根据以下关于历史文化遗址的信息，用中文写一段生动迷人的2-3段叙述。"
        "重点介绍历史、文化意义以及这个地方的特别之处。语气要温暖、吸引人、有教育意义。\n\n"
        "地点：{name}\n信息：{info}\n\n"
        "请开始讲故事："
    ),
}

FALLBACK_INFO = {
    "en": (
        "This is a historically significant site in Thailand. It represents an important part "
        "of Thai cultural heritage and is worth visiting for its architectural beauty and "
        "historical importance."
    ),
    "zh": "这是泰国一处具有重要历史意义的地点，代表着泰国文化遗产的重要组成部分，以其建筑之美和历史重要性值得一游。",
}


def generate_story(name: str, description_th: str, language: str = "en") -> str:
    lang = language if language in ("en", "zh") else "en"
    info = description_th if description_th else FALLBACK_INFO[lang]

    prompt = STORY_PROMPTS[lang].format(name=name, info=info)
    headers = {
        "Content-Type": "application/json",
        "apikey": THAILLM_API_KEY,
    }
    payload = {
        "model": "/model",
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 600,
        "temperature": 0.7,
    }

    try:
        resp = requests.post(TYPHOON_ENDPOINT, headers=headers, json=payload, timeout=60)
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"].strip()
    except Exception as e:
        # Graceful fallback: return a minimal canned story
        if lang == "en":
            return (
                f"Welcome to {name}, one of Thailand's remarkable historical treasures. "
                f"This site holds deep cultural significance and offers visitors a unique "
                f"glimpse into Thailand's rich past. As you stand here, you are surrounded "
                f"by centuries of history, art, and tradition that have shaped this beautiful country. "
                f"Take a moment to appreciate the craftsmanship and dedication of the people "
                f"who built and maintained this remarkable place."
            )
        else:
            return (
                f"欢迎来到{name}，泰国的一处历史瑰宝。"
                f"这个遗址具有深厚的文化意义，为游客提供了一个独特的视角来了解泰国丰富的历史。"
                f"当您站在这里，您被几个世纪的历史、艺术和传统所环绕，"
                f"这些都塑造了这个美丽的国家。请花一点时间欣赏建造和维护这个非凡场所的人们的工艺和奉献精神。"
            )


# ─── Text-to-Speech ───────────────────────────────────────────────────────────

async def _tts_async(text: str, voice: str, output_path: Path) -> None:
    communicator = edge_tts.Communicate(text, voice)
    await communicator.save(str(output_path))


def synthesize_speech(text: str, language: str = "en") -> str:
    lang = language if language in ("en", "zh") else "en"
    voice = TTS_VOICES[lang]
    filename = f"{uuid.uuid4().hex}.mp3"
    output_path = AUDIO_DIR / filename

    loop = asyncio.new_event_loop()
    try:
        loop.run_until_complete(_tts_async(text, voice, output_path))
    finally:
        loop.close()

    return filename


# ─── Full pipeline ─────────────────────────────────────────────────────────────

def run_story_pipeline(
    lat: float,
    lng: float,
    place_name: str,
    description_th: str,
    language: str = "en",
) -> dict:
    story = generate_story(place_name, description_th, language)
    audio_filename = synthesize_speech(story, language)
    return {
        "place_name": place_name,
        "language": language,
        "story": story,
        "audio_filename": audio_filename,
    }
