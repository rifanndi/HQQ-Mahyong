"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCart, formatIDR, CartProduct } from "./CartProvider";

const EASE = [0.22, 1, 0.36, 1] as const;
const DEMO_COUNT = 18;

function demoUrl(idx: number) {
  return `/sequence/table-demo/frame-${String(idx + 1).padStart(3, "0")}.webp`;
}

type CatalogVariant = CartProduct & {
  index: string;
  eyebrow: string;
  badge: string;
  summary: string;
  surface: string;
  cycle: string;
  noise: string;
  theme: "light" | "dark";
  media: "sequence" | "image";
  gallery: string[];
};

const VARIANTS: CatalogVariant[] = [
  // Baris 1: Hitam - Hitam
  {
    id: "songxia-x1-meja-makan",
    index: "01",
    eyebrow: "Seri X1 · Model Meja Makan",
    badge: "X1 Dining",
    name: "X1 Model Meja Makan",
    variant: "Kayu Pir Perak · Kain Abu Arang",
    price: 27500000,
    dimensionsOpen: "960 × 960 × 760 mm",
    dimensionsFolded: "960 × 960 × 760 mm (Permanen)",
    material: "Kayu Pir Perak & Trim Grafit",
    surface: "Kain Wol Abu-Abu Arang Matte",
    cycle: "± 38 Detik",
    noise: "< 46 dB",
    theme: "dark",
    summary:
      "Meja mahjong otomatis berpenutup datar yang berfungsi ganda sebagai meja makan keluarga dengan empat jalur pengangkat ubin senyap.",
    media: "image",
    image: "/images/macro-pearwood.png",
    gallery: [
      "/images/macro-pearwood.png",
      "/sequence/table-demo/frame-001.webp",
      "/images/craftsmanship-tiles.png",
    ],
  },
  {
    id: "songxia-x1-meja-lipat",
    index: "02",
    eyebrow: "Seri X1 · Model Meja Lipat",
    badge: "X1 Lipat",
    name: "X1 Model Meja Lipat",
    variant: "Kayu Pir Perak · Pedestal Roda",
    price: 28500000,
    dimensionsOpen: "960 × 960 × 760 mm",
    dimensionsFolded: "960 × 440 × 1.060 mm",
    material: "Kayu Pir Perak & Baja Grafit",
    surface: "Kain Wol Abu-Abu Arang Matte",
    cycle: "± 38 Detik",
    noise: "< 46 dB",
    theme: "dark",
    summary:
      "Empat jalur pengangkat ubin otomatis dengan mekanisme lipat vertikal ringkas dan pedestal roda pengunci hitam matte.",
    media: "sequence",
    image: "/sequence/table-demo/frame-001.webp",
    gallery: [
      "/sequence/table-demo/frame-001.webp",
      "/sequence/table-demo/frame-009.webp",
      "/sequence/table-demo/frame-018.webp",
      "/images/craftsmanship-tiles.png",
    ],
  },
  // Baris 2: Putih - Putih
  {
    id: "songxia-x2-meja-makan",
    index: "03",
    eyebrow: "Seri X2 · Model Meja Makan",
    badge: "X2 Dining",
    name: "X2 Model Meja Makan",
    variant: "Walnut Espresso · Kain Arang",
    price: 31200000,
    dimensionsOpen: "960 × 960 × 760 mm",
    dimensionsFolded: "960 × 960 × 760 mm (Permanen)",
    material: "Veneer Walnut Espresso Gelap",
    surface: "Kain Wol Abu-Abu Arang Matte",
    cycle: "± 36 Detik",
    noise: "< 44 dB",
    theme: "light",
    summary:
      "Seri X2 model meja makan dengan balutan veneer cokelat espresso serat lurus dan peredaman akustik generasi terbaru.",
    media: "image",
    image: "/images/craftsmanship-tiles.png",
    gallery: [
      "/images/craftsmanship-tiles.png",
      "/images/macro-pearwood.png",
      "/sequence/table-demo/frame-012.webp",
    ],
  },
  {
    id: "songxia-x2-meja-lipat",
    index: "04",
    eyebrow: "Seri X2 · Model Meja Lipat",
    badge: "X2 Lipat",
    name: "X2 Model Meja Lipat",
    variant: "Walnut Espresso · Engsel CNC",
    price: 32500000,
    dimensionsOpen: "960 × 960 × 760 mm",
    dimensionsFolded: "960 × 440 × 1.060 mm",
    material: "Walnut Espresso & Baja Anodized",
    surface: "Kain Wol Abu-Abu Arang Kerapatan Tinggi",
    cycle: "± 35 Detik",
    noise: "< 44 dB",
    theme: "light",
    summary:
      "Kombinasi veneer hangat dengan engsel lipat CNC presisi tinggi dan empat roda pengunci senyap yang aman untuk lantai marmer.",
    media: "image",
    image: "/images/craftsmanship-mechanism.png",
    gallery: [
      "/images/craftsmanship-mechanism.png",
      "/images/macro-pearwood.png",
      "/images/craftsmanship-tiles.png",
    ],
  },
  // Baris 3: Hitam - Hitam
  {
    id: "songxia-x87-meja-makan",
    index: "05",
    eyebrow: "Seri X87 · Model Meja Makan",
    badge: "X87 Flagship",
    name: "X87 Model Meja Makan",
    variant: "Baja Anodized · Dial Kuningan",
    price: 34500000,
    dimensionsOpen: "980 × 980 × 760 mm",
    dimensionsFolded: "980 × 980 × 760 mm (Permanen)",
    material: "Aluminium & Baja Grafit Matte",
    surface: "Kain Abu-Abu Arang Kerapatan Tinggi",
    cycle: "± 34 Detik",
    noise: "< 43 dB",
    theme: "dark",
    summary:
      "144 ubin putih gading berpunggung abu-abu batu bergerak di atas rel anodized gelap dengan struktur meja makan kokoh.",
    media: "image",
    image: "/images/craftsmanship-tiles.png",
    gallery: [
      "/images/craftsmanship-tiles.png",
      "/sequence/table-demo/frame-012.webp",
      "/images/macro-pearwood.png",
    ],
  },
  {
    id: "songxia-x87-meja-makan-kaki-bulat",
    index: "06",
    eyebrow: "Seri X87 · Kaki Bulat",
    badge: "X87 Round",
    name: "X87 Model Meja Makan Kaki Bulat",
    variant: "Baja Gelap · Bantalan Kuningan",
    price: 35800000,
    dimensionsOpen: "980 × 980 × 765 mm",
    dimensionsFolded: "980 × 980 × 765 mm (Permanen)",
    material: "Rangka Baja Gelap & Kayu Pir",
    surface: "Kain Abu-Abu Arang Anti-Pantul",
    cycle: "± 34 Detik",
    noise: "< 42 dB",
    theme: "dark",
    summary:
      "Varian flagship X87 dengan desain kaki bulat silinder solid yang memberikan ruang kaki lebih lega dan estetika ruang duduk modern.",
    media: "image",
    image: "/images/craftsmanship-mechanism.png",
    gallery: [
      "/images/craftsmanship-mechanism.png",
      "/images/macro-pearwood.png",
      "/images/craftsmanship-tiles.png",
    ],
  },
];

function SequencePreview({ active }: { active: boolean }) {
  const prefersReduced = useReducedMotion();
  const [frameIdx, setFrameIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const dirRef = useRef(1);

  useEffect(() => {
    for (let i = 0; i < DEMO_COUNT; i++) {
      const img = new Image();
      img.src = demoUrl(i);
    }
  }, []);

  useEffect(() => {
    if (prefersReduced || !playing || !active) return;
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => {
        let next = prev + dirRef.current;
        if (next >= DEMO_COUNT - 1) {
          next = DEMO_COUNT - 1;
          dirRef.current = -1;
        } else if (next <= 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });
    }, 135);
    return () => window.clearInterval(timer);
  }, [playing, active, prefersReduced]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={demoUrl(frameIdx)}
        alt={`Demonstrasi mekanisme pengangkatan ubin otomatis frame ${frameIdx + 1}`}
        className="h-full w-full object-cover object-center"
      />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setPlaying((p) => !p);
        }}
        className="absolute bottom-3 right-3 z-20 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[10px] font-medium text-white/90 backdrop-blur-md hover:border-[#D4B16A]"
      >
        {playing ? "Jeda" : "Putar"} · {String(frameIdx + 1).padStart(2, "0")}/{DEMO_COUNT}
      </button>
    </div>
  );
}

export default function ProductCatalog() {
  const [glassdoorVariant, setGlassdoorVariant] =
    useState<CatalogVariant | null>(null);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [sheetSnap, setSheetSnap] = useState<"peek" | "expanded">("peek");
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const dragSourceRef = useRef<"handle" | "content" | null>(null);

  const prefersReduced = useReducedMotion();
  const { addItem } = useCart();

  const openGlassdoor = (variant: CatalogVariant) => {
    setGalleryIdx(0);
    setSheetSnap("peek");
    setDragOffset(0);
    setGlassdoorVariant(variant);
  };

  const closeSheet = () => {
    setDragOffset(0);
    setIsDragging(false);
    setGlassdoorVariant(null);
  };

  useEffect(() => {
    if (!glassdoorVariant) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [glassdoorVariant]);

  const handleDragStart = (clientY: number, source: "handle" | "content") => {
    dragStartYRef.current = clientY;
    dragStartTimeRef.current = performance.now();
    dragSourceRef.current = source;
    if (source === "handle") {
      setIsDragging(true);
    }
  };

  const handleDragMove = (clientY: number) => {
    if (dragStartYRef.current === null) return;
    const delta = clientY - dragStartYRef.current;

    if (dragSourceRef.current === "content") {
      const el = scrollRef.current;
      const atTop = !el || el.scrollTop <= 1;
      if (atTop && delta > 6) {
        setIsDragging(true);
        setDragOffset(delta);
      } else if (sheetSnap === "peek" && delta < -12) {
        setIsDragging(true);
        setDragOffset(delta * 0.45);
      }
      return;
    }

    if (sheetSnap === "expanded" && delta < 0) {
      setDragOffset(delta * 0.25);
    } else {
      setDragOffset(delta);
    }
  };

  const handleDragEnd = () => {
    if (dragStartYRef.current === null) return;
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = dragOffset / elapsed;

    if (isDragging) {
      if (dragOffset < -35 || velocity < -0.3) {
        setSheetSnap("expanded");
      } else if (dragOffset > 100 || velocity > 0.5) {
        if (sheetSnap === "expanded" && dragOffset < 220 && velocity < 0.85) {
          setSheetSnap("peek");
        } else {
          closeSheet();
        }
      }
    }

    dragStartYRef.current = null;
    dragSourceRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  return (
    <section
      id="katalog"
      className="relative scroll-mt-14 overflow-hidden bg-[#fbfbfd] px-3 pb-16 pt-3 md:px-4 md:pb-20 md:pt-4"
      aria-label="Katalog Produk Songxia"
    >
      {/* Subtle ambient light orbs so iOS 26 Liquid Glass cards refract depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-[#d6c7b2]/25 blur-[140px]" />
        <div className="absolute right-0 top-1/3 h-[420px] w-[420px] rounded-full bg-[#d4b16a]/20 blur-[140px]" />
        <div className="absolute bottom-28 left-1/3 h-80 w-80 rounded-full bg-[#2c2c30]/[0.06] blur-[140px]" />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#fbfbfd] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#f5f5f7] via-[#f5f5f7]/75 to-transparent" />
      </div>

      {/* Apple-style 2-Column Bento Promo Grid (Baris 1 Hitam, Baris 2 Putih, Baris 3 Hitam) */}
      <div className="relative z-10 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        {VARIANTS.map((item, idx) => {
          const isDark = item.theme === "dark";
          return (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.7,
                delay: (idx % 2) * 0.08,
                ease: EASE,
              }}
              className={`relative flex flex-col justify-between overflow-hidden rounded-[26px] pt-10 text-center transition-transform duration-500 md:pt-12 ${isDark
                  ? "liquid-glass bg-[#0e0e10]/85 text-white !shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_28px_rgba(0,0,0,0.14)]"
                  : "liquid-glass-light !border !border-[#d2d2d7]/90 text-[#1d1d1f] !shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_8px_24px_rgba(0,0,0,0.04)]"
                }`}
            >
              {/* Specular top glass sheen */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-x-0 top-0 h-24 ${isDark
                    ? "bg-gradient-to-b from-white/[0.08] to-transparent"
                    : "bg-gradient-to-b from-white/70 to-transparent"
                  }`}
              />

              {/* Centered Apple-style Header + Pill Buttons */}
              <div className="relative z-10 mx-auto max-w-[460px] px-6">
                <h3 className="font-sans text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[34px]">
                  {item.name}
                </h3>
                <p
                  className={`mt-2 font-sans text-[15px] leading-[1.45] md:text-[17px] ${isDark ? "text-[#f5f5f7]/80" : "text-[#1d1d1f]/80"
                    }`}
                >
                  {item.variant} · {formatIDR(item.price)}
                </p>
                <p
                  className={`mt-1.5 text-[13px] leading-[1.5] ${isDark ? "text-[#a1a1a6]" : "text-[#6e6e73]"
                    }`}
                >
                  {item.dimensionsOpen} · {item.cycle} ({item.noise})
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="#reservasi"
                    className="rounded-full bg-[#D4B16A] px-5 py-2 text-[13px] font-medium text-[#14110D] shadow-[0_6px_18px_rgba(212,177,106,0.28)] transition-all duration-300 hover:bg-[#E5C687]"
                  >
                    Konsultasi
                  </a>
                  <button
                    type="button"
                    onClick={() => openGlassdoor(item)}
                    className={`rounded-full border px-5 py-2 text-[13px] font-medium backdrop-blur-md transition-all duration-300 ${isDark
                        ? "border-white/25 bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] hover:border-[#D4B16A] hover:bg-[#D4B16A] hover:text-[#14110D]"
                        : "border-[#D4B16A]/60 bg-white/60 text-[#8A6924] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_14px_rgba(0,0,0,0.06)] hover:bg-[#D4B16A] hover:text-[#14110D]"
                      }`}
                  >
                    Detail
                  </button>
                </div>
              </div>

              {/* Clean Product Image Area */}
              <div className="relative z-10 mt-8 aspect-[16/10] w-full overflow-hidden px-4 pb-4 md:px-6 md:pb-6">
                <div
                  className={`h-full w-full overflow-hidden rounded-2xl border ${isDark ? "border-white/15" : "border-white/80 shadow-sm"
                    }`}
                >
                  {item.media === "sequence" ? (
                    <SequencePreview active />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-heritage hover:scale-[1.03]"
                    />
                  )}
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* iOS Liquid Glass White Frosted Product Detail Bottom Sheet */}
      <AnimatePresence>
        {glassdoorVariant && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center"
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${glassdoorVariant.name}`}
          >
            {/* Backdrop Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.28, ease: EASE }}
              onClick={closeSheet}
              className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
            />

            {/* Draggable White Frosted Glass Sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{
                y: isDragging && dragOffset > 0 ? dragOffset : 0,
                height:
                  isDragging && dragOffset < 0
                    ? sheetSnap === "peek"
                      ? `min(96dvh, calc(60dvh + ${Math.abs(dragOffset)}px))`
                      : `min(98dvh, calc(96dvh + ${Math.abs(dragOffset) * 0.25}px))`
                    : sheetSnap === "expanded"
                      ? "96dvh"
                      : "60dvh",
              }}
              exit={{ y: "100%" }}
              transition={
                isDragging
                  ? { duration: 0 }
                  : prefersReduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 340, damping: 34, mass: 0.85 }
              }
              onPointerMove={(e) => handleDragMove(e.clientY)}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
              className="liquid-glass-sheet relative z-10 flex max-h-[97dvh] w-full max-w-[920px] flex-col overflow-hidden rounded-t-[28px] text-[#111111] md:rounded-t-[32px]"
            >
              {/* Drag Handle & Sticky Sheet Header */}
              <div
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  handleDragStart(e.clientY, "handle");
                }}
                onPointerMove={(e) => handleDragMove(e.clientY)}
                onPointerUp={handleDragEnd}
                onPointerCancel={handleDragEnd}
                className="shrink-0 cursor-grab touch-none select-none border-b border-black/[0.08] px-5 pb-3.5 pt-2.5 active:cursor-grabbing md:px-8"
              >
                <button
                  type="button"
                  onClick={() =>
                    setSheetSnap((s) => (s === "peek" ? "expanded" : "peek"))
                  }
                  aria-label={
                    sheetSnap === "peek"
                      ? "Perluas panel detail produk"
                      : "Kecilkan panel detail produk"
                  }
                  className="mx-auto mb-3 flex w-full items-center justify-center py-1"
                >
                  <span className="h-1.5 w-10 rounded-full bg-black/20 transition-colors hover:bg-black/35" />
                </button>

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#5c4033]/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5c4033]">
                        {glassdoorVariant.badge}
                      </span>
                      <span className="text-[11px] font-medium text-[#6e6e73]">
                        {glassdoorVariant.variant}
                      </span>
                    </div>
                    <h3 className="mt-1 font-sans text-[21px] font-semibold tracking-[-0.02em] text-[#111111] md:text-[25px]">
                      {glassdoorVariant.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={closeSheet}
                    onPointerDown={(e) => e.stopPropagation()}
                    aria-label="Tutup detail produk"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/10 bg-black/[0.05] text-[14px] text-[#111111]/75 transition-colors hover:bg-black/10 hover:text-[#111111]"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Scrollable Sheet Body */}
              <div
                ref={scrollRef}
                onTouchStart={(e) =>
                  handleDragStart(e.touches[0].clientY, "content")
                }
                onTouchMove={(e) => handleDragMove(e.touches[0].clientY)}
                onTouchEnd={handleDragEnd}
                className="min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain scroll-smooth px-5 py-5 [-webkit-overflow-scrolling:touch] md:px-8 md:py-6"
              >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
                  <div className="min-w-0 snap-start space-y-3 md:col-span-7">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-black/[0.08] bg-black/5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={glassdoorVariant.gallery[galleryIdx]}
                        alt={`${glassdoorVariant.name} galeri ${galleryIdx + 1}`}
                        className="h-full w-full object-cover transition-opacity duration-300"
                      />
                    </div>
                    <div className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-smooth pb-1">
                      {glassdoorVariant.gallery.map((src, i) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setGalleryIdx(i)}
                          className={`h-14 w-18 shrink-0 snap-start overflow-hidden rounded-xl border-2 transition-all ${galleryIdx === i
                              ? "border-[#1d1d1f] shadow-sm"
                              : "border-transparent opacity-60 hover:opacity-95"
                            }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt={`Thumbnail ${i + 1}`}
                            className="h-full w-20 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex snap-start flex-col justify-between md:col-span-5">
                    <div>
                      <p className="font-sans text-[24px] font-semibold tabular-nums text-[#111111]">
                        {formatIDR(glassdoorVariant.price)}
                      </p>
                      <p className="mt-2.5 text-[14px] leading-[1.6] text-[#404040]">
                        {glassdoorVariant.summary}
                      </p>

                      <div className="mt-5 border-t border-black/[0.08] text-[13px]">
                        <div className="flex justify-between gap-4 border-b border-black/[0.08] py-2.5">
                          <span className="text-[#6e6e73]">Dimensi Terbuka</span>
                          <span className="text-right font-medium tabular-nums text-[#111111]">
                            {glassdoorVariant.dimensionsOpen}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-black/[0.08] py-2.5">
                          <span className="text-[#6e6e73]">Dimensi Lipat</span>
                          <span className="text-right font-medium tabular-nums text-[#111111]">
                            {glassdoorVariant.dimensionsFolded}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-black/[0.08] py-2.5">
                          <span className="text-[#6e6e73]">Material</span>
                          <span className="text-right font-medium text-[#111111]">
                            {glassdoorVariant.material}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-black/[0.08] py-2.5">
                          <span className="text-[#6e6e73]">Permukaan</span>
                          <span className="text-right font-medium text-[#111111]">
                            {glassdoorVariant.surface}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4 border-b border-black/[0.08] py-2.5">
                          <span className="text-[#6e6e73]">Siklus</span>
                          <span className="text-right font-medium tabular-nums text-[#111111]">
                            {glassdoorVariant.cycle} · {glassdoorVariant.noise}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Bottom CTA with Safe-Area Support */}
              <div className="shrink-0 border-t border-black/[0.08] bg-white/50 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md md:px-8">
                <div className="flex items-center justify-between gap-3">
                  <div className="hidden sm:block">
                    <p className="text-[11px] uppercase tracking-[0.1em] text-[#6e6e73]">
                      Harga Unit
                    </p>
                    <p className="text-[16px] font-semibold tabular-nums text-[#111111]">
                      {formatIDR(glassdoorVariant.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addItem(glassdoorVariant);
                      closeSheet();
                    }}
                    className="w-full rounded-full bg-[#1d1d1f] px-6 py-3.5 text-[13px] font-medium text-white shadow-sm transition-colors duration-200 hover:bg-[#333336] sm:w-auto sm:min-w-[220px]"
                  >
                    Tambah ke Keranjang
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
