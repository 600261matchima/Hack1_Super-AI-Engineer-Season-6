import { MapPin, RefreshCw } from "lucide-react";
import type { GeoPosition, Language } from "../types";

interface HeaderProps {
  position: GeoPosition | null;
  gpsLoading: boolean;
  gpsError: string | null;
  nearbyCount: number;
  language: Language;
  onRefreshGps: () => void;
  onToggleLanguage: () => void;
}

export default function Header({
  position,
  gpsLoading,
  gpsError,
  nearbyCount,
  language,
  onRefreshGps,
  onToggleLanguage,
}: HeaderProps) {
  const label = language === "en" ? "EN" : "中文";
  const nextLabel = language === "en" ? "中文" : "EN";

  return (
    <div className="px-4 pt-4 pb-2 space-y-2">
      {/* Top bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🗺️</span>
          <div>
            <h1 className="text-text-primary font-bold text-lg leading-tight">
              {language === "en" ? "Travel Storyteller" : "旅行故事讲述者"}
            </h1>
            <p className="text-text-muted text-xs">
              {language === "en" ? "AI Heritage Guide" : "AI文化遗产导览"}
            </p>
          </div>
        </div>

        {/* Language toggle */}
        <button
          onClick={onToggleLanguage}
          className="flex items-center gap-1 bg-bg-elevated border border-white/10 rounded-xl px-3 py-1.5 text-sm font-semibold text-text-primary hover:border-accent-orange/50 transition-all"
        >
          <span className="text-base">{language === "en" ? "🇬🇧" : "🇨🇳"}</span>
          <span>{label}</span>
          <span className="text-text-muted text-xs">→ {nextLabel}</span>
        </button>
      </div>

      {/* GPS status bar */}
      <div className="flex items-center justify-between bg-bg-secondary rounded-xl px-3 py-2">
        <div className="flex items-center gap-2">
          {gpsLoading ? (
            <RefreshCw size={12} className="text-accent-orange animate-spin" />
          ) : gpsError ? (
            <MapPin size={12} className="text-text-muted" />
          ) : (
            <span className="w-2 h-2 rounded-full bg-accent-green gps-dot" />
          )}

          <span className="text-text-secondary text-xs">
            {gpsLoading
              ? language === "en" ? "Getting location…" : "正在获取位置…"
              : gpsError
              ? language === "en" ? "Using default location" : "使用默认位置"
              : position
              ? `${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`
              : "—"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {nearbyCount > 0 && (
            <span className="text-accent-orange text-xs font-semibold">
              {nearbyCount} {language === "en" ? "sites nearby" : "个附近景点"}
            </span>
          )}
          <button
            onClick={onRefreshGps}
            disabled={gpsLoading}
            className="text-text-muted hover:text-text-primary transition-colors disabled:opacity-40"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
