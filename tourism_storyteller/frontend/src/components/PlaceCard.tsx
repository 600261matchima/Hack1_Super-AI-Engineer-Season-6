import { Play } from "lucide-react";
import type { Place, Language } from "../types";
import { PLACE_TYPE_ICON } from "../types";

interface PlaceCardProps {
  place: Place;
  language: Language;
  isNearest: boolean;
  isLoading: boolean;
  onPlay: (place: Place) => void;
}

export default function PlaceCard({
  place,
  language,
  isNearest,
  isLoading,
  onPlay,
}: PlaceCardProps) {
  const icon = PLACE_TYPE_ICON[place.type] ?? PLACE_TYPE_ICON.default;
  const distLabel =
    place.distance_km < 1
      ? `${Math.round(place.distance_km * 1000)} m`
      : `${place.distance_km.toFixed(1)} km`;

  const typeLabel = place.type.replace(/_/g, " ");

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-bg-secondary rounded-2xl border border-white/5 hover:border-accent-orange/20 transition-all">
      {/* Icon */}
      <div className="w-11 h-11 rounded-xl bg-bg-elevated flex items-center justify-center text-xl shrink-0">
        {icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-text-primary font-semibold text-sm truncate max-w-[160px]">
            {place.name}
          </p>
          {isNearest && (
            <span className="badge-orange shrink-0">
              {language === "en" ? "Nearest" : "最近"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-text-muted text-xs capitalize">{typeLabel}</span>
          <span className="text-text-muted text-xs">·</span>
          <span className="text-accent-blue text-xs font-medium">{distLabel}</span>
        </div>
      </div>

      {/* Play button */}
      <button
        onClick={() => onPlay(place)}
        disabled={isLoading}
        className="w-10 h-10 rounded-xl btn-primary flex items-center justify-center shrink-0 disabled:opacity-50 disabled:cursor-wait"
        title={language === "en" ? "Listen to story" : "收听故事"}
      >
        {isLoading ? (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <Play size={16} className="ml-0.5" />
        )}
      </button>
    </div>
  );
}
