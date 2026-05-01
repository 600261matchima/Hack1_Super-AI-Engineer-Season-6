import type { Place, Language } from "../types";

interface HeroCardProps {
  place: Place | null;
  language: Language;
}

export default function HeroCard({ place, language }: HeroCardProps) {
  const formatDist = (km: number) => {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(1)} km`;
  };

  return (
    <div className="mx-4 card overflow-hidden">
      {/* Gradient header */}
      <div className="relative h-32 bg-gradient-to-br from-[#1a0a00] via-[#2d1200] to-[#0d1117] flex flex-col justify-between p-4">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-accent-orange/5 -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-1/3 w-24 h-24 rounded-full bg-accent-orange/8 translate-y-1/3" />

        <div className="relative flex items-start justify-between">
          <div className="flex gap-2">
            <span className="badge-orange">
              {language === "en" ? "🤖 AI Guide" : "🤖 AI导览"}
            </span>
            <span className="badge-green">
              {language === "en" ? "● Live" : "● 实时"}
            </span>
          </div>
          <span className="text-3xl">🏛️</span>
        </div>

        <div className="relative">
          <h2 className="text-text-primary font-bold text-xl leading-tight">
            {language === "en" ? "Travel Storyteller" : "旅行故事讲述者"}
          </h2>
          <p className="text-text-secondary text-sm mt-0.5">
            {language === "en"
              ? "GPS-powered heritage audio guide"
              : "基于GPS的文化遗产语音导览"}
          </p>
        </div>
      </div>

      {/* Nearest place info */}
      {place ? (
        <div className="px-4 py-3 bg-bg-elevated border-t border-white/5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-lg shrink-0">📍</span>
              <div className="min-w-0">
                <p className="text-text-secondary text-xs">
                  {language === "en" ? "Nearest site" : "最近景点"}
                </p>
                <p className="text-text-primary font-semibold text-sm truncate">
                  {place.name}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0 ml-2">
              <span className="badge-orange text-sm">
                {formatDist(place.distance_km)}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 bg-bg-elevated border-t border-white/5">
          <p className="text-text-muted text-sm text-center">
            {language === "en"
              ? "Searching for nearby heritage sites…"
              : "正在搜索附近的文化遗产景点…"}
          </p>
        </div>
      )}
    </div>
  );
}
