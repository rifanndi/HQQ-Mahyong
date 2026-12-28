"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

type MahjongTile = {
  id: string;
  char: string;
  subChar?: string;
  name: string;
  category: string;
  description: string;
  accent: string;
  backColor: string;
  variant: "wind" | "dragon-red" | "dragon-green" | "dragon-white" | "bamboo" | "dot" | "wan" | "flower";
};

const TILES: MahjongTile[] = [
  {
    id: "hongzhong",
    char: "中",
    name: "Naga Merah (Hongzhong)",
    category: "Keluarga Naga · 三元牌",
    description: "Simbol kehormatan & titik fokus tengah meja.",
    accent: "#9E3B33",
    backColor: "#46494D",
    variant: "dragon-red",
  },
  {
    id: "dongfeng",
    char: "東",
    name: "Angin Timur (Dong)",
    category: "Keluarga Angin · 四風牌",
    description: "Penanda putaran pembuka dan arah utama pemain.",
    accent: "#1C1B19",
    backColor: "#3D4044",
    variant: "wind",
  },
  {
    id: "yisuo",
    char: "一",
    subChar: "索",
    name: "Bambu Satu (Yisuǒ)",
    category: "Keluarga Bambu · 索子",
    description: "Ukiran burung bambu klasik dengan detail halus.",
    accent: "#2D5A43",
    backColor: "#46494D",
    variant: "bamboo",
  },
  {
    id: "wanzi",
    char: "九",
    subChar: "萬",
    name: "Sembilan Ribu (Jiuwan)",
    category: "Keluarga Karakter · 萬子",
    description: "Kaligrafi tradisional kontras tinggi di atas gading.",
    accent: "#8C332B",
    backColor: "#3D4044",
    variant: "wan",
  },
  {
    id: "tongzi",
    char: "五",
    subChar: "筒",
    name: "Lima Lingkaran (Wutong)",
    category: "Keluarga Koin · 筒子",
    description: "Pola lima koin simetris beraksen kuningan & arang.",
    accent: "#2B3A42",
    backColor: "#46494D",
    variant: "dot",
  },
  {
    id: "facai",
    char: "發",
    name: "Naga Hijau (Facai)",
    category: "Keluarga Naga · 三元牌",
    description: "Melambangkan kemakmuran dengan ukiran tegas.",
    accent: "#2E5B44",
    backColor: "#3D4044",
    variant: "dragon-green",
  },
  {
    id: "baiban",
    char: "白",
    name: "Naga Putih (Baiban)",
    category: "Keluarga Naga · 三元牌",
    description: "Bingkai kosong presisi di atas permukaan putih gading.",
    accent: "#3E4A59",
    backColor: "#46494D",
    variant: "dragon-white",
  },
  {
    id: "meihua",
    char: "梅",
    subChar: "春",
    name: "Bunga Plum (Meihua)",
    category: "Keluarga Bunga · 花牌",
    description: "Ubin bonus musiman berbingkai aksen kuningan.",
    accent: "#9C7A42",
    backColor: "#3D4044",
    variant: "flower",
  },
];

function TileFaceArtwork({ tile }: { tile: MahjongTile }) {
  if (tile.variant === "dragon-white") {
    return (
      <div className="flex h-full w-full items-center justify-center p-5">
        <div className="h-full w-full rounded-md border-[2.5px] border-[#3E4A59]/80 p-1.5">
          <div className="h-full w-full rounded-[3px] border border-[#3E4A59]/35" />
        </div>
      </div>
    );
  }

  if (tile.variant === "dot") {
    return (
      <div className="grid h-full w-full grid-cols-3 grid-rows-3 items-center justify-items-center p-5">
        {[
          [0, 0],
          [0, 2],
          [1, 1],
          [2, 0],
          [2, 2],
        ].map(([r, c], i) => (
          <div
            key={i}
            style={{
              gridRowStart: r + 1,
              gridColumnStart: c + 1,
              borderColor: i === 2 ? "#9E3B33" : tile.accent,
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full border-[3px]"
          >
            <div
              style={{
                backgroundColor: i === 2 ? "#9E3B33" : tile.accent,
              }}
              className="h-2.5 w-2.5 rounded-full"
            />
          </div>
        ))}
      </div>
    );
  }

  if (tile.variant === "bamboo") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-5">
        <svg
          viewBox="0 0 64 90"
          className="h-28 w-20"
          fill="none"
          aria-hidden="true"
        >
          <rect x="27" y="10" width="10" height="70" rx="4" fill="#2D5A43" />
          <path d="M24 28h16M24 45h16M24 62h16" stroke="#EDE8E0" strokeWidth="2.2" />
          <circle cx="32" cy="18" r="7" fill="#9E3B33" />
          <circle cx="32" cy="18" r="3" fill="#EDE8E0" />
        </svg>
      </div>
    );
  }

  if (tile.variant === "wan") {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 select-none">
        <span className="font-serif text-[46px] font-medium leading-none text-[#1C1B19]">
          {tile.char}
        </span>
        <span
          style={{ color: tile.accent }}
          className="font-serif text-[48px] font-medium leading-none"
        >
          {tile.subChar}
        </span>
      </div>
    );
  }

  if (tile.variant === "flower") {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center select-none">
        <span className="absolute right-3.5 top-3 font-sans text-[12px] font-medium text-[#9C7A42]">
          1
        </span>
        <span
          style={{ color: tile.accent }}
          className="font-serif text-[58px] font-normal leading-none"
        >
          {tile.char}
        </span>
        <span className="mt-2 font-serif text-[14px] tracking-[0.2em] text-[#2D5A43]">
          {tile.subChar}
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center select-none">
      <span
        style={{ color: tile.accent }}
        className="font-serif text-[70px] font-medium leading-none drop-shadow-[0_1px_0_rgba(255,255,255,0.6)]"
      >
        {tile.char}
      </span>
    </div>
  );
}

export default function MahjongTilesShowcase() {
  const [phase, setPhase] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const prefersReduced = useReducedMotion();
  const pausedRef = useRef(paused);
  const phaseRef = useRef(0);
  const targetPhaseRef = useRef<number | null>(null);

  const total = TILES.length;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Continuous silky-smooth rolling arc animation (60fps RAF)
  useEffect(() => {
    if (prefersReduced) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.033, (now - lastTime) / 1000);
      lastTime = now;

      if (targetPhaseRef.current !== null) {
        // Smooth glide when user clicks a specific tile or indicator dot
        let diff = targetPhaseRef.current - phaseRef.current;
        while (diff > total / 2) diff -= total;
        while (diff < -total / 2) diff += total;
        if (Math.abs(diff) < 0.002) {
          phaseRef.current = (targetPhaseRef.current + total) % total;
          targetPhaseRef.current = null;
        } else {
          phaseRef.current = (phaseRef.current + diff * Math.min(1, dt * 7) + total) % total;
        }
        setPhase(phaseRef.current);
      } else if (!pausedRef.current) {
        // Calm, fluid continuous rolling speed
        phaseRef.current = (phaseRef.current + dt * 0.58) % total;
        setPhase(phaseRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, total]);

  const activeIdx = Math.round(phase) % total;
  const activeTile = TILES[activeIdx];

  const jumpTo = (idx: number) => {
    if (prefersReduced) {
      phaseRef.current = idx;
      setPhase(idx);
    } else {
      targetPhaseRef.current = idx;
    }
  };

  return (
    <section
      id="kartu-mahjong"
      className="relative z-20 overflow-hidden bg-black px-6 py-24 md:px-12 md:py-32 lg:px-16"
      aria-label="Macam-macam kartu dan ubin mahjong"
    >
      {/* Subtle radial studio spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 50% 62%, rgba(201,160,92,0.06) 0%, rgba(6,6,6,0) 70%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px]">
        {/* Centered Apple-inspired editorial header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="mx-auto max-w-[740px] pt-1 text-center"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2997ff]">
            144 Keping · Putih Gading &amp; Abu Es
          </p>
          <h2 className="mt-2 font-sans text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-white md:text-[42px]">
            Macam-Macam Kartu Mahjong.
          </h2>
          <p className="mx-auto mt-3 max-w-[500px] font-sans text-[14px] leading-[1.55] text-[#f5f5f7]/75 md:text-[16px]">
            Dari keluarga Naga, Angin, hingga Bambu, Karakter, dan Koin—setiap
            keping diukir presisi di atas komposit gading matte.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#katalog"
              className="rounded-full bg-[#0071e3] px-6 py-2.5 text-[13px] font-medium text-white transition-colors duration-300 hover:bg-[#0077ed]"
            >
              Selengkapnya
            </a>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="rounded-full border border-[#2997ff] px-5 py-2.5 text-[13px] font-medium text-[#2997ff] transition-colors duration-300 hover:bg-[#0071e3] hover:text-white"
            >
              {paused ? "Putar Rotasi" : "Jeda Rotasi"}
            </button>
          </div>
        </motion.div>

        {/* Arched Rotating 3D Mahjong Tiles Fan Stage */}
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="relative mx-auto mt-12 flex h-[300px] w-full max-w-[1040px] items-center justify-center md:mt-14 md:h-[360px]"
          style={{
            perspective: "1400px",
          }}
        >
          {TILES.map((tile, idx) => {
            let offset = idx - phase;
            while (offset > total / 2) offset -= total;
            while (offset < -total / 2) offset += total;

            const absOffset = Math.abs(offset);
            const isVisible = absOffset <= 2.6;

            // Spacious 3D arc geometry so cards never collide or clip each other
            const x = offset * (isMobile ? 166 : 234);
            const y = Math.pow(absOffset, 1.45) * (isMobile ? 22 : 34);
            const z = -Math.pow(absOffset, 1.3) * (isMobile ? 55 : 85);
            const rotate = offset * (isMobile ? 13 : 15);
            const scale = Math.max(0.68, 1.04 - absOffset * 0.16);
            const opacity = Math.max(0, 1 - Math.pow(absOffset / 2.45, 2.2));
            const zIndex = Math.round(100 - absOffset * 20);

            return (
              <button
                key={tile.id}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-label={`Pilih ubin ${tile.name}`}
                style={{
                  zIndex,
                  pointerEvents: absOffset <= 1.6 ? "auto" : "none",
                  opacity: isVisible ? opacity : 0,
                  transform: prefersReduced
                    ? `translate3d(${x}px, ${y}px, 0) scale(${scale})`
                    : `translate3d(${x}px, ${y}px, ${z}px) rotate(${rotate}deg) scale(${scale})`,
                  willChange: "transform, opacity",
                }}
                className="group absolute focus:outline-none"
              >
                {/* 3D Extruded Mahjong Tile Body */}
                <div className="relative h-[196px] w-[140px] md:h-[246px] md:w-[174px]">
                  {/* Extruded ice-grey / slate back layer */}
                  <div
                    style={{ backgroundColor: tile.backColor }}
                    className="absolute inset-0 translate-x-[7px] translate-y-[9px] rounded-[20px] shadow-[0_28px_60px_rgba(0,0,0,0.85)]"
                  />
                  {/* Mid bevel layer */}
                  <div className="absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-[20px] bg-[#CFC8BC]" />
                  {/* Ivory front face */}
                  <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[20px] border border-white/60 bg-gradient-to-br from-[#F4EFE6] via-[#EDE6DA] to-[#DDD4C4] shadow-[inset_0_2px_4px_rgba(255,255,255,0.85)]">
                    <TileFaceArtwork tile={tile} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Tile Clean Text Info & Navigation */}
        <div className="mt-2.5 flex flex-col items-center gap-4">
          <div className="px-4 py-2 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2997ff]">
              {activeTile.category}
            </p>
            <h3 className="mt-1 font-sans text-[20px] font-semibold text-white">
              {activeTile.name}
            </h3>
            <p className="mt-1 text-[13px] text-[#f5f5f7]/70">
              {activeTile.description}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {TILES.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                onClick={() => jumpTo(idx)}
                aria-label={`Lihat ${t.name}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIdx
                    ? "w-7 bg-[#0071e3]"
                    : "w-1.5 bg-white/25 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
