from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from pathlib import Path
import pipeline

app = FastAPI(title="Travel Storyteller API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STATIC_DIR = Path(__file__).parent / "static"
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")


# ─── Models ───────────────────────────────────────────────────────────────────

class StoryRequest(BaseModel):
    lat: float
    lng: float
    place_name: str
    description_th: str = ""
    language: str = "en"  # "en" | "zh"


# ─── Routes ──────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/places")
def get_places(
    lat: float = Query(..., description="Latitude"),
    lng: float = Query(..., description="Longitude"),
    radius: int = Query(5000, ge=500, le=20000, description="Search radius in meters"),
):
    places = pipeline.fetch_nearby_places(lat, lng, radius)
    return {"places": places, "count": len(places)}


@app.post("/api/story")
def create_story(req: StoryRequest):
    if req.language not in ("en", "zh"):
        raise HTTPException(status_code=400, detail="language must be 'en' or 'zh'")
    result = pipeline.run_story_pipeline(
        lat=req.lat,
        lng=req.lng,
        place_name=req.place_name,
        description_th=req.description_th,
        language=req.language,
    )
    result["audio_url"] = f"/static/audio/{result['audio_filename']}"
    return result


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
