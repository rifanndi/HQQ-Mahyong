"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SkeletonImage from "./SkeletonImage";

const EASE = [0.22, 1, 0.36, 1] as const;

type CraftCard = {
  code: string;
  title: string;
  material: string;
  subtitle: string;
  description: string;
  src: string;
  alt: string;
};

const CRAFT_CARDS: CraftCard[] = [
  {
    code: "01",
    title: "Jalur Ubin & Modul Tanam",
    material: "Putih gading / abu-abu es & kain gelap",
    subtitle:
      "Keheningan adalah ukuran pertama dari kualitas sebuah meja otomatis.",
    description:
      "Di bagian tengah, modul kontrol melingkar dipasang rata dengan bidang kain tanpa bibir menonjol. Cincin tipis kuningan hangat menjadi satu-satunya garis penanda visual di tengah bidang gelap, sehingga tangan menemukan tombol tanpa harus mencari.",
    src: "/images/craftsmanship-tiles.png",
    alt: "Susunan ubin mahjong putih gading dan abu-abu es di atas kain abu-abu arang di samping dial kontrol melingkar",
  },
  {
    code: "02",
    title: "Engsel & Pedestal Pengunci",
    material: "Baja gelap & kuningan",
    subtitle: "Lipatan yang tidak mengorbankan kekokohan rangka.",
    description:
      "Pedestal tengah berpusat rendah bertumpu pada empat roda pengunci hitam matte. Setelah posisi ditemukan di ruang tamu atau ruang baca, satu tekanan kaki mengunci meja pada lantai marmer maupun kayu solid tanpa bergeser sedikit pun sepanjang malam.",
    src: "/images/craftsmanship-mechanism.png",
    alt: "Engsel lipat baja anodized gelap dengan bantalan kuningan dan pedestal roda pengunci hitam matte",
  },
  {
    code: "03",
    title: "Serat Kayu Pir & Trim Grafit",
    material: "Veneer serat lurus & aluminium anodized",
    subtitle: "Kehangatan serat kayu yang diputus tegas oleh sudut grafit.",
    description:
      "Panel kabinet dibalut veneer Kayu Pir Perak dan Walnut Espresso berpori tertutup dengan toleransi ± 1,5 mm, dipadukan bumper sudut grafit gelap matte agar tahan benturan ringan tanpa pantulan cahaya.",
    src: "/images/macro-pearwood.png",
    alt: "Detail serat Kayu Pir Perak bertemu sudut aluminium anodized grafit gelap",
  },
  {
    code: "04",
    title: "Dial Kontrol & Empat Jalur",
    material: "Wol felt abu-abu arang matte",
    subtitle: "Empat dinding ubin naik serempak di bawah 46 dB.",
    description:
      "Bidang permainan dilapisi wol felt tenun padat anti-pantul yang menyerap energi tumbukan ubin, bekerja bersama motor brushed-less terisolasi karet untuk menjaga percakapan ruang tetap tenang.",
    src: "/sequence/table-demo/frame-001.webp",
    alt: "Modul kontrol melingkar tanam dan empat jalur pengangkatan ubin otomatis",
  },
];

export default function Craftsmanship() {
  const [activeCode, setActiveCode] = useState<string | null>(null);
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);
  const prefersReduced = useReducedMotion();

  const trackRef = useRef<HTMLDivElement | null>(null);
  const isPointerDownRef = useRef(false);
  const dragStartXRef = useRef(0);
  const scrollStartLeftRef = useRef(0);
  const hasDraggedRef = useRef(false);

  const toggleCard = (code: string) => {
    if (hasDraggedRef.current) return;
    setActiveCode((prev) => (prev === code ? null : code));
  };

  const scrollToSlide = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped =
      ((index % CRAFT_CARDS.length) + CRAFT_CARDS.length) % CRAFT_CARDS.length;
    const cardEl = track.children[clamped] as HTMLElement | undefined;
    if (!cardEl) return;
    track.scrollTo({
      left: cardEl.offsetLeft - track.offsetLeft,
      behavior: "smooth",
    });
    setActiveIndex(clamped);
  };

  // Smooth continuous infinite marquee to the left (pauses when off-screen or interacting)
  useEffect(() => {
    if (prefersReduced) return;
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let lastTime = performance.now();
    let inView = true;
    const speedPxPerSec = 42;

    const tick = (now: number) => {
      if (!inView) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const paused =
        activeCode !== null || hoveredCode !== null || isInteracting;

      if (!paused && track.scrollWidth > track.clientWidth) {
        const halfWidth = track.scrollWidth / 2;
        track.scrollLeft += speedPxPerSec * dt;
        if (track.scrollLeft >= halfWidth) {
          track.scrollLeft -= halfWidth;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && rafId === 0) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120px" }
    );
    obs.observe(track);

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, [activeCode, hoveredCode, isInteracting, prefersReduced]);

  const handleTrackScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    // Seamless wrap-around during manual scroll/drag
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth > 0) {
      if (track.scrollLeft >= halfWidth) {
        track.scrollLeft -= halfWidth;
      } else if (track.scrollLeft <= 1 && isInteracting) {
        track.scrollLeft += halfWidth;
      }
    }

    const children = Array.from(track.children) as HTMLElement[];
    if (children.length === 0) return;

    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < CRAFT_CARDS.length; i++) {
      const diff = Math.abs(
        children[i].offsetLeft - track.offsetLeft - (track.scrollLeft % halfWidth)
      );
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    setActiveIndex(closestIdx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const track = trackRef.current;
    if (!track) return;
    setIsInteracting(true);
    isPointerDownRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    scrollStartLeftRef.current = track.scrollLeft;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      hasDraggedRef.current = true;
    }
    track.scrollLeft = scrollStartLeftRef.current - dx;
  };

  const handlePointerUpOrLeave = () => {
    setIsInteracting(false);
    if (!isPointerDownRef.current) return;
    isPointerDownRef.current = false;
    window.setTimeout(() => {
      hasDraggedRef.current = false;
    }, 60);
  };

  return (
    <section
      id="mekanisme"
      className="scroll-mt-14 bg-[#f5f5f7] px-6 py-12 text-[#1d1d1f] md:px-12 md:py-16 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.9, ease: EASE }}
          className="mb-8 text-center md:mb-10"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0071e3]">
            Bahan &amp; Material
          </p>
          <h2 className="mx-auto mt-2 max-w-[680px] font-sans text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#1d1d1f] md:text-[42px]">
            Material &amp; Konstruksi Produk.
          </h2>
          <p className="mx-auto mt-2.5 max-w-[540px] font-sans text-[13.5px] leading-[1.6] text-[#6e6e73] md:text-[15px]">
            Veneer Kayu Pir Perak, Walnut Espresso, kain wol arang matte anti-pantul,
            serta rangka engsel baja anodized dengan bantalan kuningan presisi.
          </p>
        </motion.div>

        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrLeave}
          onPointerLeave={handlePointerUpOrLeave}
          onTouchStart={() => setIsInteracting(true)}
          onTouchEnd={() => setIsInteracting(false)}
          className="flex cursor-grab gap-4 overflow-x-auto pb-3 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] active:cursor-grabbing md:gap-6 [&::-webkit-scrollbar]:hidden"
        >
          {[...CRAFT_CARDS, ...CRAFT_CARDS].map((card, idx) => {
            const isActive = activeCode === card.code;

            return (
              <motion.article
                key={`${card.code}-${idx}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.85,
                  delay: Math.min((idx % CRAFT_CARDS.length) * 0.06, 0.18),
                  ease: EASE,
                }}
                className="w-[84vw] shrink-0 sm:w-[68vw] md:w-[48%] lg:w-[46%]"
              >
                <button
                  type="button"
                  onClick={() => toggleCard(card.code)}
                  onMouseEnter={() => setHoveredCode(card.code)}
                  onMouseLeave={() =>
                    setHoveredCode((prev) => (prev === card.code ? null : prev))
                  }
                  aria-expanded={isActive}
                  className="group relative block aspect-[4/4.3] w-full overflow-hidden rounded-2xl border border-black/[0.08] bg-black text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] sm:aspect-[4/3.6] md:aspect-[1/1] lg:aspect-[4/3]"
                >
                  {/* Sharp default image -> blurs and zooms smoothly on hover or tap */}
                  <SkeletonImage
                    src={card.src}
                    alt={card.alt}
                    dark
                    draggable={false}
                    className={`h-full w-full select-none object-cover transition-all duration-[450ms] ease-heritage group-hover:scale-[1.03] group-hover:blur-md ${
                      isActive ? "scale-[1.03] blur-md" : ""
                    }`}
                  />

                  {/* Subtle bottom readability gradient in default state */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent transition-opacity duration-[450ms] ease-heritage group-hover:opacity-0 ${
                      isActive ? "opacity-0" : "opacity-100"
                    }`}
                  />

                  {/* Darkened blur backdrop on hover / tap */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-black/70 backdrop-blur-[3px] transition-opacity duration-[450ms] ease-heritage group-hover:opacity-100 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  {/* Minimal default bottom bar */}
                  <div
                    className={`absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-4 transition-all duration-[450ms] ease-heritage group-hover:translate-y-2 group-hover:opacity-0 sm:p-5 md:p-6 ${
                      isActive ? "translate-y-2 opacity-0" : "opacity-100"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="label-caps text-[10px] text-[#f5f2eb]/90">
                        {card.code} · {card.title}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#f5f2eb]/65 sm:text-[12px]">
                        {card.material}
                      </p>
                    </div>
                    <span className="label-caps shrink-0 text-[9.5px] text-[#b89c68]">
                      + Detail
                    </span>
                  </div>

                  {/* Interactive Material Overlay on Hover / Tap (never clipped on any screen) */}
                  <div
                    className={`absolute inset-0 z-20 flex flex-col overflow-y-auto p-5 transition-all duration-[450ms] ease-heritage group-hover:translate-y-0 group-hover:opacity-100 md:p-5 lg:p-8 ${
                      isActive
                        ? "translate-y-0 opacity-100"
                        : "translate-y-3 opacity-0"
                    }`}
                  >
                    <div className="my-auto w-full">
                      <div className="flex flex-col gap-1 border-b border-white/15 pb-2 lg:flex-row lg:items-center lg:justify-between lg:gap-3 lg:pb-2.5">
                        <span className="label-caps text-[9.5px] text-[#b89c68] lg:text-[10px]">
                          {card.code} · {card.title}
                        </span>
                        <span className="text-[10.5px] text-[#f5f2eb]/65 lg:text-[11px]">
                          {card.material}
                        </span>
                      </div>

                      <h3 className="mt-2.5 font-sans text-[16px] font-semibold leading-[1.28] text-[#f5f2eb] md:text-[17px] lg:mt-4 lg:text-[21px]">
                        {card.subtitle}
                      </h3>

                      <p className="mt-2 text-[12px] leading-[1.58] text-[#f5f2eb]/85 md:text-[12.5px] lg:mt-3 lg:text-[14px] lg:leading-[1.65]">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>

        {/* Smooth Slider Controls & Pagination Dots */}
        <div className="mt-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {CRAFT_CARDS.map((card, i) => (
              <button
                key={card.code}
                type="button"
                onClick={() => scrollToSlide(i)}
                aria-label={`Lihat slide ${card.code}: ${card.title}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIndex === i
                    ? "w-7 bg-[#1d1d1f]"
                    : "w-2 bg-black/20 hover:bg-black/40"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex - 1)}
              disabled={activeIndex === 0}
              aria-label="Slide sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[15px] text-[#1d1d1f] shadow-sm backdrop-blur-md transition-all hover:bg-white disabled:opacity-35"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(activeIndex + 1)}
              disabled={activeIndex === CRAFT_CARDS.length - 1}
              aria-label="Slide berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[15px] text-[#1d1d1f] shadow-sm backdrop-blur-md transition-all hover:bg-white disabled:opacity-35"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
