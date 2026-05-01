import { useRef, useState, useEffect } from "react";
import { Play, Pause, RotateCcw } from "lucide-react";
import type { Language } from "../types";

interface AudioPlayerProps {
  audioUrl: string;
  story: string;
  placeName: string;
  language: Language;
  onClose: () => void;
}

export default function AudioPlayer({
  audioUrl,
  story,
  placeName,
  language,
  onClose,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // Auto-play when mounted
    audioRef.current?.play().then(() => setPlaying(true)).catch(() => {});
  }, [audioUrl]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const restart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().then(() => setPlaying(true)).catch(() => {});
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="mx-4 card animate-fade-in overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-accent-orange/20 to-transparent px-4 py-3 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎙️</span>
          <div>
            <p className="text-text-secondary text-xs">
              {language === "en" ? "Now playing" : "正在播放"}
            </p>
            <p className="text-text-primary font-semibold text-sm truncate max-w-[200px]">
              {placeName}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-text-muted hover:text-text-primary text-lg leading-none px-1"
        >
          ✕
        </button>
      </div>

      {/* Waveform + controls */}
      <div className="px-4 py-3 space-y-3">
        {/* Animated waveform */}
        <div className="flex items-center justify-center gap-1 h-8">
          {playing ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="wave-bar" style={{ animationDelay: `${i * 0.1}s` }} />
            ))
          ) : (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-[3px] h-[6px] bg-text-muted rounded" />
            ))
          )}
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={progress}
            onChange={(e) => {
              if (audioRef.current) {
                audioRef.current.currentTime = Number(e.target.value);
                setProgress(Number(e.target.value));
              }
            }}
            className="w-full h-1.5 rounded-full accent-accent-orange cursor-pointer"
            style={{
              background: `linear-gradient(to right, #FF6B35 ${(progress / (duration || 1)) * 100}%, #21262D ${(progress / (duration || 1)) * 100}%)`,
            }}
          />
          <div className="flex justify-between text-text-muted text-xs">
            <span>{formatTime(progress)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={restart}
            className="text-text-secondary hover:text-text-primary transition-colors p-2"
          >
            <RotateCcw size={18} />
          </button>
          <button
            onClick={toggle}
            className="w-12 h-12 rounded-full btn-primary flex items-center justify-center"
          >
            {playing ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
          </button>
        </div>
      </div>

      {/* Story text */}
      <div className="px-4 pb-4">
        <details className="group">
          <summary className="text-accent-orange text-xs font-semibold cursor-pointer select-none list-none flex items-center gap-1 pb-2">
            <span className="group-open:rotate-90 transition-transform inline-block">▶</span>
            {language === "en" ? "Read story" : "阅读故事"}
          </summary>
          <p className="text-text-secondary text-sm leading-relaxed">{story}</p>
        </details>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={() => setProgress(audioRef.current?.currentTime ?? 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration ?? 0)}
        onEnded={() => setPlaying(false)}
      />
    </div>
  );
}
