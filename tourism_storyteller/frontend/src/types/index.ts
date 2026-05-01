export type Language = "en" | "zh";

export interface Place {
  id: string;
  name: string;
  name_th: string;
  lat: number;
  lng: number;
  type: string;
  distance_km: number;
  description_th: string;
  tags: Record<string, string>;
}

export interface StoryResult {
  place_name: string;
  language: Language;
  story: string;
  audio_filename: string;
  audio_url: string;
}

export interface GeoPosition {
  lat: number;
  lng: number;
  accuracy?: number;
}

export type FilterCategory = "all" | "temple" | "historic" | "attraction" | "nature";

export interface FilterOption {
  key: FilterCategory;
  labelEn: string;
  labelZh: string;
  icon: string;
}

export const FILTER_OPTIONS: FilterOption[] = [
  { key: "all",        labelEn: "All",       labelZh: "全部",   icon: "🗺️" },
  { key: "temple",     labelEn: "Temple",    labelZh: "寺庙",   icon: "🛕" },
  { key: "historic",   labelEn: "Historic",  labelZh: "历史",   icon: "🏛️" },
  { key: "attraction", labelEn: "Attraction",labelZh: "景点",   icon: "⭐" },
  { key: "nature",     labelEn: "Nature",    labelZh: "自然",   icon: "🌿" },
];

export const PLACE_TYPE_ICON: Record<string, string> = {
  temple: "🛕",
  monastery: "🛕",
  place_of_worship: "🛕",
  ruins: "🏛️",
  archaeological_site: "🏺",
  monument: "🗿",
  castle: "🏰",
  fort: "🏰",
  attraction: "⭐",
  museum: "🏛️",
  pagoda: "🛕",
  shrine: "⛩️",
  default: "📍",
};

export function placeMatchesFilter(place: Place, filter: FilterCategory): boolean {
  if (filter === "all") return true;
  const t = place.type.toLowerCase();
  if (filter === "temple") return ["temple", "monastery", "place_of_worship", "pagoda", "shrine"].some(k => t.includes(k));
  if (filter === "historic") return ["ruins", "archaeological", "monument", "castle", "fort", "historic"].some(k => t.includes(k));
  if (filter === "attraction") return ["attraction", "museum", "viewpoint", "artwork"].some(k => t.includes(k));
  if (filter === "nature") return ["park", "nature", "garden", "forest", "waterfall"].some(k => t.includes(k));
  return true;
}
