"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

type CraftCard = {
  code: string;
  title: string;
  material: string;
  subtitle: string;
  description: string;
  src: string;
  fallbackSrc: string;
  alt: string;
};

const CRAFT_CARDS: CraftCard[] = [
  {
    code: "01",
    title: "Besi & Rangka",
    material: "Baja anodized & rel grafit",
    subtitle: "Struktur inti kaku yang meredam getaran sejak putaran pertama.",
    description:
      "Rangka dalam menggunakan profil baja dan aluminium anodized presisi tinggi dengan jalur pengangkat empat sisi yang sejajar, menjaga meja tetap stabil tanpa bunyi logam berlebih.",
    src: "/images/craftsmanship-mechanism.png",
    fallbackSrc: "/sequence/table-demo/frame-001.webp",
    alt: "Rangka besi dan engsel baja anodized gelap pada meja mahjong otomatis",
  },
  {
    code: "02",
    title: "Kayu Pir & Walnut",
    material: "Veneer serat lurus & tepi tertutup",
    subtitle: "Kehangatan serat kayu yang diputus tegas oleh sudut grafit.",
    description:
      "Panel kabinet memadukan Kayu Pir Perak dan Walnut Espresso berpori tertutup dengan toleransi ± 1,5 mm, memberi karakter furnitur ruang tamu modern.",
    src: "/images/macro-pearwood.png",
    fallbackSrc: "/images/craftsmanship-tiles.png",
    alt: "Detail serat Kayu Pir Perak bertemu sudut grafit gelap",
  },
  {
    code: "03",
    title: "Karpet Wol Arang",
    material: "Wol felt matte anti-pantul",
    subtitle: "Permukaan lembut yang menyerap pantulan ubin dan cahaya.",
    description:
      "Bidang permainan dilapisi wol felt tenun padat berwarna abu-abu arang agar ubin meluncur halus, tidak silau di bawah lampu ruang, dan nyaman disentuh.",
    src: "/sequence/table-demo/frame-001.webp",
    fallbackSrc: "/images/craftsmanship-tiles.png",
    alt: "Permukaan karpet wol abu-abu arang matte dengan modul kontrol tanam",
  },
  {
    code: "04",
    title: "Roda & Engsel",
    material: "Bantalan kuningan & caster pengunci",
    subtitle: "Lipatan yang tidak mengorbankan kekokohan rangka.",
    description:
      "Engsel lipat CNC dengan bantalan kuningan dipadukan empat roda pengunci hitam matte—mudah digeser saat merapikan ruang, lalu terkunci rapat saat dipakai.",
    src: "/images/craftsmanship-mechanism.png",
    fallbackSrc: "/sequence/table-demo/frame-001.webp",
    alt: "Engsel lipat dengan bantalan kuningan dan pedestal roda pengunci",
  },
  {
    code: "05",
    title: "Keramik / Ubin",
    material: "Komposit gading & punggung abu es",
    subtitle: "Presisi bobot dan ukiran yang konsisten di seluruh 144 keping.",
    description:
      "Setiap ubin dikalibrasi ukuran dan magnetiknya agar penyortiran otomatis berjalan cepat tanpa macet, dengan kontras karakter yang jelas di berbagai pencahayaan.",
    src: "/images/craftsmanship-tiles.png",
    fallbackSrc: "/images/macro-pearwood.png",
    alt: "Susunan ubin mahjong putih gading dan abu-abu es di atas kain gelap",
  },
  {
    code: "06",
    title: "Plastik & Trim",
    material: "Polimer bumper & housing sensor",
    subtitle: "Perlindungan sudut dan insulasi jalur yang tahan aus.",
    description:
      "Komponen bumper sudut, panduan rel, dan rumah modul memakai polimer rekayasa berdensitas tinggi untuk menahan benturan ringan serta menjaga isolasi akustik.",
    src: "/images/macro-pearwood.png",
    fallbackSrc: "/sequence/table-demo/frame-001.webp",
    alt: "Detail bumper sudut polimer dan trim grafit pada meja otomatis",
  },
];

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function shortestDelta(from: number, to: number, len: number) {
  let d = mod(to - from, len);
  if (d > len / 2) d -= len;
  return d;
}

function easeGlide(t: number) {
  return 1 - Math.pow(1 - t, 3.2);
}

function CraftImage({
  src,
  fallbackSrc,
  alt,
  className,
}: {
  src: string;
  fallbackSrc: string;
  alt: string;
  className?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      loading="eager"
      decoding="async"
      draggable={false}
      onError={() => {
        if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
      }}
      className={className}
    />
  );
}

export default function Craftsmanship() {
  const prefersReduced = useReducedMotion();
  const len = CRAFT_CARDS.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [openDetailCode, setOpenDetailCode] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);

  const posRef = useRef(0);
  const glideDurationRef = useRef(0.46);
  const animRef = useRef<{
    mode: "hold" | "glide";
    elapsed: number;
    from: number;
    to: number;
  }>({
    mode: "hold",
    elapsed: 0,
    from: 0,
    to: 0,
  });

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startPos: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startPos: 0,
    moved: false,
  });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // 5 kartu terlihat di laptop (tengah + 2 kiri + 2 kanan), 3 kartu di HP
  const applyTransforms = (pos: number, mobile: boolean) => {
    const spacingX = mobile ? 142 : 210;

    for (let i = 0; i < len; i++) {
      const el = cardRefs.current[i];
      const veil = veilRefs.current[i];
      if (!el) continue;

      let d = i - mod(pos, len);
      if (d > len / 2) d -= len;
      if (d < -len / 2) d += len;

      const absD = Math.abs(d);
      const maxReach = mobile ? 1.35 : 2.35;
      const isVisible = absD <= maxReach;

      const translateX = d * spacingX;
      const scaleX = Math.max(0.62, 1 - absD * (mobile ? 0.14 : 0.14));
      const scaleY = Math.max(0.52, 1 - absD * (mobile ? 0.22 : 0.18));
      const translateY = absD * (mobile ? 16 : 16);

      let opacity = 0;
      if (isVisible) {
        if (mobile) {
          opacity = absD <= 1 ? 1 - absD * 0.36 : Math.max(0, 1 - (absD - 1) * 2.5) * 0.64;
        } else if (absD <= 1) {
          opacity = 1 - absD * 0.22;
        } else if (absD <= 2) {
          opacity = 0.78 - (absD - 1) * 0.42;
        } else {
          opacity = Math.max(0, 0.36 * (1 - (absD - 2) / 0.35));
        }
      }

      const zIndex = Math.round(60 - absD * 14);

      el.style.opacity = String(opacity);
      el.style.pointerEvents = absD < 0.95 ? "auto" : "none";
      el.style.zIndex = String(zIndex);
      el.style.transform = `translate3d(${translateX}px, ${translateY}px, 0) scale(${scaleX}, ${scaleY})`;

      if (veil) {
        const veilOpacity = Math.min(0.62, Math.max(0, (absD - 0.12) * 0.28));
        veil.style.opacity = String(veilOpacity);
      }
    }
  };

  const glideToIndex = (targetIdx: number, duration = 0.44) => {
    const wrappedTarget = mod(targetIdx, len);
    const current = mod(posRef.current, len);
    const delta = shortestDelta(current, wrappedTarget, len);

    animRef.current = {
      mode: "glide",
      elapsed: 0,
      from: current,
      to: current + delta,
    };
    glideDurationRef.current = duration;
    setActiveIndex(wrappedTarget);
  };

  useEffect(() => {
    applyTransforms(posRef.current, isMobile);
  }, [isMobile]);

  useEffect(() => {
    if (prefersReduced) {
      applyTransforms(activeIndex, isMobile);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let inView = true;
    let lastReportedIdx = activeIndex;

    const HOLD_DURATION = 1.3;
    const DEFAULT_GLIDE = 0.46;

    const tick = (now: number) => {
      if (!inView) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const paused = isPaused || openDetailCode !== null || dragRef.current.active;
      const st = animRef.current;

      if (!paused) {
        st.elapsed += dt;

        if (st.mode === "hold") {
          if (st.elapsed >= HOLD_DURATION) {
            const base = mod(posRef.current, len);
            const nextNearest = Math.round(base) + 1;
            st.mode = "glide";
            st.elapsed = 0;
            st.from = base;
            st.to = nextNearest;
            glideDurationRef.current = DEFAULT_GLIDE;
          }
        } else {
          const dur = Math.max(0.18, glideDurationRef.current);
          const t = Math.min(1, st.elapsed / dur);
          const eased = easeGlide(t);
          const currentPos = mod(st.from + (st.to - st.from) * eased, len);
          posRef.current = currentPos;
          applyTransforms(currentPos, isMobile);

          const nearestIdx = mod(Math.round(currentPos), len);
          if (nearestIdx !== lastReportedIdx) {
            lastReportedIdx = nearestIdx;
            setActiveIndex(nearestIdx);
          }

          if (t >= 1) {
            const settled = mod(st.to, len);
            posRef.current = settled;
            applyTransforms(settled, isMobile);
            lastReportedIdx = settled;
            setActiveIndex(settled);
            st.mode = "hold";
            st.elapsed = 0;
            st.from = settled;
            st.to = settled;
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const stage = stageRef.current;
    const obs = stage
      ? new IntersectionObserver(
        ([entry]) => {
          inView = entry.isIntersecting;
          if (inView && rafId === 0) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(tick);
          }
        },
        { rootMargin: "120px" }
      )
      : null;

    if (stage && obs) obs.observe(stage);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs?.disconnect();
    };
  }, [isPaused, openDetailCode, isMobile, prefersReduced, len]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startPos: posRef.current,
      moved: false,
    };
    setIsPaused(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = dragRef.current;
    if (!g.active) return;
    const dx = e.clientX - g.startX;
    if (Math.abs(dx) > 6) g.moved = true;

    const pxPerCard = isMobile ? 160 : 230;
    const nextPos = mod(g.startPos - dx / pxPerCard, len);
    posRef.current = nextPos;
    applyTransforms(nextPos, isMobile);
  };

  const finishDrag = () => {
    const g = dragRef.current;
    if (!g.active) return;
    g.active = false;

    const nearest = mod(Math.round(posRef.current), len);
    glideToIndex(nearest, 0.32);

    window.setTimeout(() => {
      dragRef.current.moved = false;
      setIsPaused(false);
    }, 180);
  };

  const handleCardClick = (idx: number, code: string) => {
    if (dragRef.current.moved) return;
    const nearest = mod(Math.round(posRef.current), len);

    if (idx !== nearest) {
      setOpenDetailCode(null);
      glideToIndex(idx, 0.38);
      return;
    }

    setOpenDetailCode((prev) => (prev === code ? null : code));
  };

  return (
    <section
      id="mekanisme"
      className="scroll-mt-14 overflow-x-clip bg-[#09090b] px-0 py-14 text-white md:px-10 md:py-20 lg:px-14"
    >
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="mb-8 px-6 text-center md:mb-11 md:px-0"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D4B16A]">
            Bahan &amp; Material
          </p>
          <h2 className="mx-auto mt-2 max-w-[680px] font-sans text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-white md:text-[42px]">
            Material &amp; Konstruksi Produk.
          </h2>
          <p className="mx-auto mt-2.5 max-w-[540px] font-sans text-[13.5px] leading-[1.6] text-white/65 md:text-[15px]">
            Besi, Kayu Pir &amp; Walnut, Karpet Wol Arang, Roda &amp; Engsel,
            Keramik Ubin, serta Trim Plastik presisi.
          </p>
        </motion.div>

        <div
          ref={stageRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            if (!dragRef.current.active) setIsPaused(false);
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          className="relative mx-auto flex h-[430px] w-full cursor-grab touch-pan-y select-none items-center justify-center active:cursor-grabbing sm:h-[470px] md:h-[520px]"
        >
          {CRAFT_CARDS.map((card, idx) => {
            const isDetailOpen = openDetailCode === card.code;

            return (
              <div
                key={card.code}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{ willChange: "transform, opacity" }}
                className="absolute h-[390px] w-[78vw] max-w-[340px] sm:h-[430px] sm:w-[360px] md:h-[480px] md:w-[390px]"
              >
                <button
                  type="button"
                  onClick={() => handleCardClick(idx, card.code)}
                  aria-expanded={isDetailOpen}
                  className="group relative h-full w-full overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-b from-[#1b1b20] to-[#0f0f12] text-left shadow-[0_24px_64px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B16A]"
                >
                  <CraftImage
                    src={card.src}
                    fallbackSrc={card.fallbackSrc}
                    alt={card.alt}
                    className={`h-full w-full select-none object-cover transition-all duration-500 ${isDetailOpen ? "scale-[1.04] blur-sm brightness-75" : ""
                      }`}
                  />

                  <div
                    ref={(el) => {
                      veilRefs.current[idx] = el;
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#09090b] transition-opacity duration-200"
                    style={{ opacity: 0 }}
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-white/[0.06]"
                  />

                  <div
                    className={`absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-5 transition-opacity duration-300 ${isDetailOpen ? "opacity-0" : "opacity-100"
                      }`}
                  >
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E5C687]">
                        {card.code} · {card.title}
                      </p>
                      <p className="mt-1 truncate text-[12px] text-white/75">
                        {card.material}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[10px] font-medium text-white/90 backdrop-blur-md">
                      Detail
                    </span>
                  </div>

                  <div
                    className={`absolute inset-0 z-20 flex flex-col justify-between bg-black/75 p-5 backdrop-blur-md transition-opacity duration-300 md:p-6 ${isDetailOpen
                        ? "pointer-events-auto opacity-100"
                        : "pointer-events-none opacity-0"
                      }`}
                  >
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E5C687]">
                        {card.code} · {card.title}
                      </span>
                      <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] text-white/90">
                        Tutup
                      </span>
                    </div>

                    <div className="my-auto py-3">
                      <p className="text-[11px] text-white/60">{card.material}</p>
                      <h3 className="mt-1.5 font-sans text-[18px] font-semibold leading-[1.25] text-white md:text-[20px]">
                        {card.subtitle}
                      </h3>
                      <p className="mt-2.5 text-[12.5px] leading-[1.6] text-white/85 md:text-[13.5px]">
                        {card.description}
                      </p>
                    </div>

                    <p className="text-[10.5px] text-white/55">
                      Ketuk kartu lagi untuk kembali ke tampilan foto.
                    </p>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 px-6 md:px-0">
          <div className="flex flex-wrap items-center gap-2">
            {CRAFT_CARDS.map((card, i) => (
              <button
                key={card.code}
                type="button"
                onClick={() => {
                  setOpenDetailCode(null);
                  glideToIndex(i, 0.42);
                }}
                aria-label={`Lihat kartu ${card.code}: ${card.title}`}
                className={`h-2 rounded-full transition-all duration-300 ${activeIndex === i
                    ? "w-7 bg-[#D4B16A]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                  }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOpenDetailCode(null);
                glideToIndex(activeIndex - 1, 0.38);
              }}
              aria-label="Kartu sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[15px] text-white backdrop-blur-md transition-colors hover:border-[#D4B16A] hover:text-[#E5C687]"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenDetailCode(null);
                glideToIndex(activeIndex + 1, 0.38);
              }}
              aria-label="Kartu berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-[15px] text-white backdrop-blur-md transition-colors hover:border-[#D4B16A] hover:text-[#E5C687]"
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
