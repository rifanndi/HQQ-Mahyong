"use client";

import { useEffect, useRef, useState } from "react";

export default function ChineseAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userMutedRef = useRef(false);
  const unlockedRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    const audio = new Audio("/audio/china-ambient.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.45;
    audioRef.current = audio;

    const cleanupListeners = () => {
      window.removeEventListener("pointerdown", unlockAndPlay);
      window.removeEventListener("click", unlockAndPlay);
      window.removeEventListener("touchstart", unlockAndPlay);
      window.removeEventListener("keydown", unlockAndPlay);
    };

    const tryImmediateUnmutedPlay = async () => {
      if (!mounted || userMutedRef.current) return;
      try {
        audio.muted = false;
        await audio.play();
        if (mounted) {
          unlockedRef.current = true;
          setIsPlaying(true);
          cleanupListeners();
        }
      } catch {
        // Browser blocks unmuted autoplay on cold load; start muted & pre-buffered
        try {
          audio.muted = true;
          await audio.play();
        } catch {
          // Ignore
        }
      }
    };

    // Synchronous unlock inside user gesture so browser never blocks audio
    function unlockAndPlay() {
      if (!mounted || userMutedRef.current) {
        cleanupListeners();
        return;
      }
      audio.muted = false;
      const p = audio.play();
      if (p !== undefined) {
        p.then(() => {
          if (mounted) {
            unlockedRef.current = true;
            setIsPlaying(true);
            cleanupListeners();
          }
        }).catch(() => {
          // Still blocked; keep listeners
        });
      }
    }

    const onEnded = () => {
      if (!mounted || userMutedRef.current) return;
      audio.currentTime = 0;
      void audio.play();
    };

    audio.addEventListener("ended", onEnded);
    window.addEventListener("pointerdown", unlockAndPlay, { passive: true });
    window.addEventListener("click", unlockAndPlay, { passive: true });
    window.addEventListener("touchstart", unlockAndPlay, { passive: true });
    window.addEventListener("keydown", unlockAndPlay, { passive: true });

    void tryImmediateUnmutedPlay();

    return () => {
      mounted = false;
      cleanupListeners();
      audio.removeEventListener("ended", onEnded);
      audio.pause();
      audio.src = "";
    };
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextMuted = !userMutedRef.current;
    userMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (nextMuted) {
      audio.muted = true;
    } else {
      audio.muted = false;
      if (audio.paused) {
        void audio.play().then(() => {
          unlockedRef.current = true;
          setIsPlaying(true);
        });
      } else {
        setIsPlaying(true);
      }
    }
  };

  const active = isPlaying && !isMuted;

  return (
    <div className="fixed bottom-6 left-6 z-40">
      <button
        type="button"
        onClick={toggleMusic}
        aria-pressed={!isMuted}
        aria-label={isMuted ? "Nyalakan musik latar" : "Matikan musik latar"}
        className="liquid-glass-light group relative flex h-12 w-12 items-center justify-center rounded-full text-[#1d1d1f] shadow-[0_12px_32px_rgba(0,0,0,0.14)] transition-all duration-150 hover:scale-105 hover:border-[#0071e3]/60 active:translate-y-0.5 active:scale-90 active:shadow-[0_4px_12px_rgba(0,0,0,0.12)]"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-colors duration-300 ${
            active ? "text-[#0071e3]" : "text-[#1d1d1f]/45"
          }`}
          aria-hidden="true"
        >
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
          {isMuted && (
            <line
              x1="3"
              y1="3"
              x2="21"
              y2="21"
              stroke="#dc2626"
              strokeWidth="2"
            />
          )}
        </svg>

        {active && (
          <span
            aria-hidden="true"
            className="absolute right-2 top-2 h-1.5 w-1.5 animate-pulse rounded-full bg-[#0071e3]"
          />
        )}
      </button>
    </div>
  );
}
