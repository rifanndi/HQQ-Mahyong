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
      <div className="relative">
        {/* Floating music notes (only when active) */}
        {active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-5 left-1 h-16 w-16"
          >
            {/* Note 1: ♪ */}
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="animate-note-1 absolute bottom-1 left-2 h-5 w-5 text-[#141416] drop-shadow-[0_0_6px_rgba(255,255,255,0.95)]"
            >
              <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
            </svg>
            {/* Note 2: ♫ */}
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="animate-note-2 absolute bottom-2 left-7 h-6 w-6 text-[#C99E48] drop-shadow-[0_0_6px_rgba(0,0,0,0.45)]"
            >
              <path d="M9 3v10.55A3.5 3.5 0 1 0 11 17V6h7v6.55A3.5 3.5 0 1 0 20 16V3H9z" />
            </svg>
            {/* Note 3: ♪ */}
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="animate-note-3 absolute bottom-1 -left-1 h-4 w-4 text-[#141416] drop-shadow-[0_0_6px_rgba(255,255,255,0.95)]"
            >
              <path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z" />
            </svg>
          </div>
        )}

        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={!isMuted}
          aria-label={isMuted ? "Nyalakan musik latar" : "Matikan musik latar"}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-black/15 bg-white/80 p-1 shadow-[0_12px_30px_rgba(0,0,0,0.18)] backdrop-blur-xl transition-all duration-150 hover:scale-105 active:translate-y-0.5 active:scale-90"
        >
          {/* Spinning Black Vinyl Record (stops when muted) */}
          <div
            className={`relative flex h-full w-full items-center justify-center rounded-full bg-[#151517] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] ${
              active ? "animate-vinyl-spin" : ""
            }`}
          >
            {/* Vinyl Grooves */}
            <span
              aria-hidden="true"
              className="absolute inset-1.5 rounded-full border border-white/[0.12]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-3 rounded-full border border-white/[0.1]"
            />
            {/* Specular highlight on vinyl so rotation is visible */}
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/[0.14] to-transparent"
            />
            {/* Gold Center Label + Spindle Hole */}
            <span className="relative flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-[#E5C687] to-[#B8924A] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#151517]" />
            </span>
          </div>

          {/* Tonearm / Stik Pemutar (swings onto record when playing, lifts off when muted) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 28 28"
            className={`pointer-events-none absolute -right-0.5 -top-0.5 h-8 w-8 origin-[22px_5px] transition-transform duration-500 ease-out ${
              active ? "rotate-[20deg]" : "-rotate-[14deg]"
            }`}
          >
            {/* Pivot base */}
            <circle cx="22" cy="5" r="2.6" fill="#D4D4D8" stroke="#1d1d1f" strokeWidth="0.9" />
            {/* Tonearm stick */}
            <path
              d="M22 6 L17 17 L14 20"
              fill="none"
              stroke="#E4E4E7"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M22 6 L17 17 L14 20"
              fill="none"
              stroke="#27272A"
              strokeWidth="0.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Cartridge head */}
            <rect
              x="12.2"
              y="18.8"
              width="3.4"
              height="2.2"
              rx="0.6"
              transform="rotate(-35 14 20)"
              fill="#D4B16A"
              stroke="#1d1d1f"
              strokeWidth="0.6"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
