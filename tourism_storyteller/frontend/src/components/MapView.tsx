import type { Place, GeoPosition, Language } from "../types";

interface MapViewProps {
  position: GeoPosition | null;
  places: Place[];
  language: Language;
}

// Lightweight OSM embed using iframe (no npm dependency needed)
export default function MapView({ position, places, language }: MapViewProps) {
  if (!position) return null;

  const { lat, lng } = position;
  const zoom = 15;
  // OpenStreetMap embed URL — shows map centered on user
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.02},${lat - 0.02},${lng + 0.02},${lat + 0.02}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="mx-4 card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
        <span className="text-text-secondary text-xs font-medium">
          {language === "en" ? "🗺️ Map" : "🗺️ 地图"}
        </span>
        <a
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-accent-blue text-xs hover:underline"
        >
          {language === "en" ? "Open full map ↗" : "打开完整地图 ↗"}
        </a>
      </div>
      <div className="relative h-48">
        <iframe
          title="map"
          src={src}
          className="w-full h-full border-0"
          loading="lazy"
          allowFullScreen
        />
        {/* overlay pins count */}
        {places.length > 0 && (
          <div className="absolute top-2 right-2 bg-bg-primary/80 backdrop-blur-sm rounded-lg px-2 py-1 text-xs text-text-primary border border-white/10">
            📍 {places.length} {language === "en" ? "sites" : "景点"}
          </div>
        )}
      </div>
    </div>
  );
}
