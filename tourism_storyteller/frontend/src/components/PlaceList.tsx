import PlaceCard from "./PlaceCard";
import type { Place, FilterCategory, Language } from "../types";
import { placeMatchesFilter } from "../types";

interface PlaceListProps {
  places: Place[];
  language: Language;
  filter: FilterCategory;
  loadingPlaceId: string | null;
  onPlay: (place: Place) => void;
}

export default function PlaceList({
  places,
  language,
  filter,
  loadingPlaceId,
  onPlay,
}: PlaceListProps) {
  const filtered = places.filter((p) => placeMatchesFilter(p, filter));

  if (filtered.length === 0) {
    return (
      <div className="mx-4 py-12 flex flex-col items-center gap-3 text-center">
        <span className="text-4xl">🔍</span>
        <p className="text-text-secondary text-sm">
          {language === "en"
            ? "No sites found in this category nearby."
            : "此类别附近未找到景点。"}
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 space-y-2">
      <div className="flex items-center justify-between py-1">
        <p className="text-text-secondary text-xs font-medium">
          {language === "en" ? "Nearby sites · sorted by distance" : "附近景点 · 按距离排序"}
        </p>
        <span className="text-text-muted text-xs">{filtered.length}</span>
      </div>

      {filtered.map((place, idx) => (
        <PlaceCard
          key={place.id}
          place={place}
          language={language}
          isNearest={idx === 0}
          isLoading={loadingPlaceId === place.id}
          onPlay={onPlay}
        />
      ))}
    </div>
  );
}
