import { useState, useCallback } from "react";
import type { Place, StoryResult, Language } from "../types";

const BASE = "";  // vite proxy handles /api → localhost:8000

export function usePlaces() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPlaces = useCallback(async (lat: number, lng: number, radius = 5000) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/api/places?lat=${lat}&lng=${lng}&radius=${radius}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setPlaces(data.places ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load places");
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return { places, loading, error, fetchPlaces };
}

export function useStory() {
  const [result, setResult] = useState<StoryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateStory = useCallback(
    async (place: Place, lat: number, lng: number, language: Language) => {
      setLoading(true);
      setError(null);
      setResult(null);
      try {
        const res = await fetch(`${BASE}/api/story`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lat,
            lng,
            place_name: place.name,
            description_th: place.description_th,
            language,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: StoryResult = await res.json();
        setResult(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to generate story");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const clear = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, generateStory, clear };
}
