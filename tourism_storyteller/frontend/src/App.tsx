import { useState, useEffect, useCallback } from "react";
import Header from "./components/Header";
import HeroCard from "./components/HeroCard";
import MapView from "./components/MapView";
import FilterBar from "./components/FilterBar";
import PlaceList from "./components/PlaceList";
import AudioPlayer from "./components/AudioPlayer";
import { useGeolocation } from "./hooks/useGeolocation";
import { usePlaces, useStory } from "./hooks/useApi";
import type { Language, FilterCategory, Place } from "./types";

export default function App() {
  const [language, setLanguage] = useState<Language>("en");
  const [filter, setFilter] = useState<FilterCategory>("all");
  const [loadingPlaceId, setLoadingPlaceId] = useState<string | null>(null);

  const { position, error: gpsError, loading: gpsLoading, refresh: refreshGps } = useGeolocation();
  const { places, loading: placesLoading, fetchPlaces } = usePlaces();
  const { result: storyResult, loading: storyLoading, generateStory, clear: clearStory } = useStory();

  // Fetch places whenever position changes
  useEffect(() => {
    if (position) {
      fetchPlaces(position.lat, position.lng);
    }
  }, [position, fetchPlaces]);

  const handlePlay = useCallback(
    async (place: Place) => {
      if (!position) return;
      setLoadingPlaceId(place.id);
      clearStory();
      await generateStory(place, position.lat, position.lng, language);
      setLoadingPlaceId(null);
    },
    [position, language, generateStory, clearStory]
  );

  const nearestPlace = places[0] ?? null;

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      {/* Mobile-style container */}
      <div className="w-full max-w-md mx-auto flex flex-col min-h-screen pb-6">

        {/* Header */}
        <Header
          position={position}
          gpsLoading={gpsLoading}
          gpsError={gpsError}
          nearbyCount={places.length}
          language={language}
          onRefreshGps={() => {
            refreshGps();
          }}
          onToggleLanguage={() => setLanguage((l) => (l === "en" ? "zh" : "en"))}
        />

        <div className="flex flex-col gap-3 mt-3">

          {/* Hero card */}
          <HeroCard place={nearestPlace} language={language} />

          {/* Map */}
          <MapView position={position} places={places} language={language} />

          {/* Audio player — shown after story generated */}
          {storyResult && (
            <AudioPlayer
              audioUrl={storyResult.audio_url}
              story={storyResult.story}
              placeName={storyResult.place_name}
              language={language}
              onClose={clearStory}
            />
          )}

          {/* Filter bar */}
          <FilterBar active={filter} language={language} onChange={setFilter} />

          {/* Place list */}
          {placesLoading ? (
            <div className="flex flex-col items-center gap-3 py-10">
              <span className="w-8 h-8 border-2 border-accent-orange/30 border-t-accent-orange rounded-full animate-spin" />
              <p className="text-text-muted text-sm">
                {language === "en" ? "Searching nearby sites…" : "搜索附近景点…"}
              </p>
            </div>
          ) : (
            <PlaceList
              places={places}
              language={language}
              filter={filter}
              loadingPlaceId={storyLoading ? loadingPlaceId : null}
              onPlay={handlePlay}
            />
          )}

          {/* Error banner */}
          {gpsError && !gpsLoading && (
            <div className="mx-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-2 text-yellow-400 text-xs">
              {language === "en"
                ? "⚠️ Using Bangkok as default location. Enable GPS for accurate results."
                : "⚠️ 使用曼谷作为默认位置。启用GPS以获取准确结果。"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
