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
  {
    id: "songxia-putih-bulan",
    index: "01",
    eyebrow: "Edisi Utama · Lipat Otomatis",
    badge: "Flagship",
    name: "Songxia Putih Bulan",
    variant: "Kayu Pir Perak · Kain Abu Arang",
    price: 28500000,
    dimensionsOpen: "960 × 960 × 760 mm",
    dimensionsFolded: "960 × 440 × 1.060 mm",
    material: "Kayu Pir Perak & Trim Grafit",
    surface: "Kain Wol Abu-Abu Arang Matte",
    cycle: "± 38 Detik",
    noise: "< 46 dB",
    theme: "light",
    summary:
      "Empat jalur pengangkat ubin otomatis dengan dial kontrol tanam dan pedestal roda pengunci hitam matte.",
    media: "sequence",
    image: "/sequence/table-demo/frame-001.webp",
    gallery: [
      "/sequence/table-demo/frame-001.webp",
      "/sequence/table-demo/frame-009.webp",
      "/sequence/table-demo/frame-018.webp",
      "/images/craftsmanship-tiles.png",
    ],
  },
  {
    id: "songxia-espresso-walnut",
    index: "02",
    eyebrow: "Edisi Ruang Tamu · Veneer Hangat",
    badge: "Heritage",
    name: "Songxia Espresso Walnut",
    variant: "Walnut Espresso · Kain Arang",
    price: 31200000,
    dimensionsOpen: "960 × 960 × 760 mm",
    dimensionsFolded: "960 × 440 × 1.060 mm",
    material: "Veneer Walnut Espresso Gelap",
    surface: "Kain Wol Abu-Abu Arang Matte",
    cycle: "± 36 Detik",
    noise: "< 44 dB",
    theme: "light",
    summary:
      "Balutan veneer cokelat espresso serat lurus yang menyatu dengan interior kayu gelap tanpa pantulan cahaya.",
    media: "image",
    image: "/images/macro-pearwood.png",
    gallery: [
      "/images/macro-pearwood.png",
      "/images/craftsmanship-tiles.png",
      "/images/craftsmanship-mechanism.png",
    ],
  },
  {
    id: "songxia-grafit-arang",
    index: "03",
    eyebrow: "Modul & Permukaan · Presisi",
    badge: "Studio",
    name: "Songxia Grafit Arang",
    variant: "Baja Anodized · Dial Kuningan",
    price: 29800000,
    dimensionsOpen: "980 × 980 × 760 mm",
    dimensionsFolded: "980 × 450 × 1.070 mm",
    material: "Aluminium & Baja Grafit Matte",
    surface: "Kain Abu-Abu Arang Kerapatan Tinggi",
    cycle: "± 35 Detik",
    noise: "< 45 dB",
    theme: "dark",
    summary:
      "144 ubin putih gading berpunggung abu-abu batu bergerak di atas rel anodized gelap yang hampir tanpa suara.",
    media: "image",
    image: "/images/craftsmanship-tiles.png",
    gallery: [
      "/images/craftsmanship-tiles.png",
      "/sequence/table-demo/frame-012.webp",
      "/images/macro-pearwood.png",
    ],
  },
  {
    id: "songxia-pedestal-pro",
    index: "04",
    eyebrow: "Struktur & Mobilitas · Heavy-Duty",
    badge: "Pro",
    name: "Songxia Pedestal Pro",
    variant: "Baja Gelap · Bantalan Kuningan",
    price: 33000000,
    dimensionsOpen: "960 × 960 × 765 mm",
    dimensionsFolded: "960 × 420 × 1.050 mm",
    material: "Rangka Baja Gelap & Kayu Pir",
    surface: "Kain Abu-Abu Arang Anti-Pantul",
    cycle: "± 34 Detik",
    noise: "< 43 dB",
    theme: "dark",
    summary:
      "Engsel lipat CNC dengan bantalan kuningan presisi dan empat roda pengunci senyap untuk lantai marmer.",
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
        className="absolute bottom-3 right-3 z-20 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[10px] font-medium text-white/90 backdrop-blur-md hover:border-[#0071e3]"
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
  const prefersReduced = useReducedMotion();
  const { addItem } = useCart();

  const openGlassdoor = (variant: CatalogVariant) => {
    setGalleryIdx(0);
    setGlassdoorVariant(variant);
  };

  return (
    <section
      id="katalog"
      className="scroll-mt-14 bg-white p-3 md:p-4"
      aria-label="Katalog Produk Songxia"
    >
      {/* Apple-style 2-Column Bento Promo Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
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
              className={`flex flex-col justify-between overflow-hidden rounded-2xl pt-10 text-center md:pt-12 ${
                isDark
                  ? "bg-black text-white"
                  : "bg-[#f5f5f7] text-[#1d1d1f]"
              }`}
            >
              {/* Centered Apple-style Header + Pill Buttons */}
              <div className="mx-auto max-w-[460px] px-6">
                <h3 className="font-sans text-[28px] font-semibold leading-[1.1] tracking-[-0.02em] md:text-[36px]">
                  {item.name}
                </h3>
                <p
                  className={`mt-2 font-sans text-[15px] leading-[1.45] md:text-[17px] ${
                    isDark ? "text-[#f5f5f7]/80" : "text-[#1d1d1f]/80"
                  }`}
                >
                  {item.variant} · {formatIDR(item.price)}
                </p>
                <p
                  className={`mt-1.5 text-[13px] leading-[1.5] ${
                    isDark ? "text-[#86868b]" : "text-[#6e6e73]"
                  }`}
                >
                  {item.dimensionsOpen} · {item.cycle} ({item.noise})
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href="#reservasi"
                    className="rounded-full bg-[#0071e3] px-5 py-2 text-[13px] font-medium text-white transition-colors duration-300 hover:bg-[#0077ed]"
                  >
                    Konsultasi
                  </a>
                  <button
                    type="button"
                    onClick={() => openGlassdoor(item)}
                    className={`rounded-full border px-5 py-2 text-[13px] font-medium transition-colors duration-300 ${
                      isDark
                        ? "border-[#2997ff] text-[#2997ff] hover:bg-[#0071e3] hover:text-white"
                        : "border-[#0071e3] text-[#0071e3] hover:bg-[#0071e3] hover:text-white"
                    }`}
                  >
                    Detail
                  </button>
                </div>
              </div>

              {/* Clean Product Image Area */}
              <div className="mt-8 aspect-[16/10] w-full overflow-hidden px-4 pb-4 md:px-6 md:pb-6">
                <div className="h-full w-full overflow-hidden rounded-2xl">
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

      {/* Frosted Glassdoor Product Detail & Gallery Modal */}
      <AnimatePresence>
        {glassdoorVariant && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`Detail ${glassdoorVariant.name}`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.35, ease: EASE }}
              onClick={() => setGlassdoorVariant(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: prefersReduced ? 0 : 0.45, ease: EASE }}
              className="liquid-glass relative z-10 max-h-[90vh] w-full max-w-[940px] overflow-y-auto overflow-x-hidden rounded-3xl text-white"
            >
              {!prefersReduced && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                >
                  <motion.div
                    initial={{ x: "0%" }}
                    animate={{ x: "-102%" }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="absolute inset-y-0 left-0 w-1/2 border-r border-white/15 bg-[#1c1c1e]/90 backdrop-blur-md"
                  />
                  <motion.div
                    initial={{ x: "0%" }}
                    animate={{ x: "102%" }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="absolute inset-y-0 right-0 w-1/2 border-l border-white/15 bg-[#1c1c1e]/90 backdrop-blur-md"
                  />
                </div>
              )}

              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4 md:px-8">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2997ff]">
                    Detail &amp; Galeri
                  </p>
                  <h3 className="mt-0.5 font-sans text-[22px] font-semibold text-white">
                    {glassdoorVariant.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGlassdoorVariant(null)}
                  aria-label="Tutup detail produk"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[14px] text-white/75 transition-colors hover:border-[#2997ff] hover:text-[#2997ff]"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-12 md:p-8">
                <div className="min-w-0 space-y-4 md:col-span-7">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/10 bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={glassdoorVariant.gallery[galleryIdx]}
                      alt={`${glassdoorVariant.name} galeri ${galleryIdx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {glassdoorVariant.gallery.map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setGalleryIdx(i)}
                        className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border transition-colors ${
                          galleryIdx === i
                            ? "border-[#0071e3]"
                            : "border-white/15 opacity-55 hover:opacity-90"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`Thumbnail ${i + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between md:col-span-5">
                  <div>
                    <p className="font-sans text-[24px] font-semibold tabular-nums text-white">
                      {formatIDR(glassdoorVariant.price)}
                    </p>
                    <p className="mt-3 text-[14px] leading-[1.65] text-white/70">
                      {glassdoorVariant.summary}
                    </p>

                    <div className="mt-6 border-t border-white/10 text-[13px]">
                      <div className="flex justify-between border-b border-white/10 py-2.5">
                        <span className="text-white/50">Dimensi Terbuka</span>
                        <span className="tabular-nums text-white/95">
                          {glassdoorVariant.dimensionsOpen}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-white/10 py-2.5">
                        <span className="text-white/50">Dimensi Lipat</span>
                        <span className="tabular-nums text-white/95">
                          {glassdoorVariant.dimensionsFolded}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-white/10 py-2.5">
                        <span className="text-white/50">Material</span>
                        <span className="text-right text-white/95">
                          {glassdoorVariant.material}
                        </span>
                      </div>
                      <div className="flex justify-between border-b border-white/10 py-2.5">
                        <span className="text-white/50">Siklus</span>
                        <span className="tabular-nums text-white/95">
                          {glassdoorVariant.cycle} · {glassdoorVariant.noise}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addItem(glassdoorVariant);
                      setGlassdoorVariant(null);
                    }}
                    className="mt-8 w-full rounded-full bg-[#0071e3] py-3.5 text-[13px] font-medium text-white transition-colors duration-300 hover:bg-[#0077ed]"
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
