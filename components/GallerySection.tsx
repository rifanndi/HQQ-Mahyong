"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

type GalleryPhoto = {
  id: string;
  src: string;
  title: string;
  category: string;
  caption: string;
};

const LEFT_COLUMN_PHOTOS: GalleryPhoto[] = [
  {
    id: "gal-1",
    src: "/sequence/table-demo/frame-001.webp",
    title: "Bidang Permainan & Dial Tanam",
    category: "Permukaan · 2026",
    caption: "Kain wol abu-abu arang matte dengan modul kontrol rata permukaan.",
  },
  {
    id: "gal-2",
    src: "/images/macro-pearwood.png",
    title: "Serat Kayu Pir Perak",
    category: "Material Kabinet · 2026",
    caption: "Pertemuan veneer serat lurus dengan sudut grafit anodized.",
  },
  {
    id: "gal-3",
    src: "/images/craftsmanship-tiles.png",
    title: "144 Ubin Putih Gading",
    category: "Aksesori · 2026",
    caption: "Komposit berkerapatan tinggi berpunggung abu-abu es matte.",
  },
];

const RIGHT_COLUMN_PHOTOS: GalleryPhoto[] = [
  {
    id: "gal-4",
    src: "/sequence/table-demo/frame-010.webp",
    title: "Empat Jalur Angkat Sinkron",
    category: "Mekanisme · 2026",
    caption: "Pengangkatan 144 ubin putih gading secara senyap di bawah 46 dB.",
  },
  {
    id: "gal-5",
    src: "/images/craftsmanship-mechanism.png",
    title: "Engsel Baja & Roda Pengunci",
    category: "Struktur · 2026",
    caption: "Bantalan kuningan presisi dan empat roda putar matte black.",
  },
  {
    id: "gal-6",
    src: "/sequence/table-demo/frame-018.webp",
    title: "Kesiapan Bermain Penuh",
    category: "Siluet · 2026",
    caption: "Keempat dinding ubin tersusun rapi tanpa pantulan cahaya.",
  },
];

function GalleryCard({
  photo,
  onSelect,
}: {
  photo: GalleryPhoto;
  onSelect: (p: GalleryPhoto) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(photo)}
      className="group w-full overflow-hidden rounded-3xl border border-black/[0.06] bg-white p-3.5 text-left shadow-[0_8px_28px_rgba(0,0,0,0.05)] transition-all duration-300 hover:border-[#0071e3]/40 hover:shadow-[0_14px_36px_rgba(0,0,0,0.09)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.src}
          alt={photo.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-heritage group-hover:scale-[1.03]"
        />
      </div>
      <div className="px-2 pb-1.5 pt-3.5">
        <h3 className="font-sans text-[16px] font-semibold text-[#1d1d1f]">
          {photo.title}
        </h3>
        <p className="mt-1 text-[12.5px] text-[#6e6e73]">{photo.caption}</p>
      </div>
    </button>
  );
}

export default function GallerySection() {
  const [selected, setSelected] = useState<GalleryPhoto | null>(null);
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="galeri"
      className="scroll-mt-14 bg-white px-4 py-12 text-[#1d1d1f] md:px-10 md:py-16 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="mb-8 text-center md:mb-10"
        >
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0071e3]">
            Galeri Visual
          </p>
          <h2 className="mt-2 font-sans text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1d1d1f] md:text-[48px]">
            Detail dari setiap sudut.
          </h2>
          <p className="mx-auto mt-3 max-w-[480px] text-[15px] leading-[1.6] text-[#6e6e73]">
            Arahkan kursor untuk menjeda, atau klik foto untuk melihat pratinjau
            penuh.
          </p>
        </motion.div>

        {/* 2-Column Opposing Vertical Auto-Scrolling Gallery (Matching Reference Video) */}
        <div
          className="gallery-marquee relative grid h-[560px] grid-cols-1 gap-5 overflow-hidden rounded-[32px] border border-black/[0.06] bg-[#f5f5f7] p-4 md:h-[640px] md:grid-cols-2 md:gap-6 md:p-6"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)",
          }}
        >
          {/* Left Column: Scrolls Upward */}
          <div className="relative h-full overflow-hidden">
            <div
              className={`flex flex-col gap-5 ${
                prefersReduced ? "" : "animate-gallery-up"
              }`}
            >
              {[...LEFT_COLUMN_PHOTOS, ...LEFT_COLUMN_PHOTOS].map(
                (photo, index) => (
                  <GalleryCard
                    key={`${photo.id}-${index}`}
                    photo={photo}
                    onSelect={setSelected}
                  />
                )
              )}
            </div>
          </div>

          {/* Right Column: Scrolls Downward (hidden duplicate loop on mobile if stacked, shown on md+) */}
          <div className="relative hidden h-full overflow-hidden md:block">
            <div
              className={`flex flex-col gap-5 ${
                prefersReduced ? "" : "animate-gallery-down"
              }`}
            >
              {[...RIGHT_COLUMN_PHOTOS, ...RIGHT_COLUMN_PHOTOS].map(
                (photo, index) => (
                  <GalleryCard
                    key={`${photo.id}-${index}`}
                    photo={photo}
                    onSelect={setSelected}
                  />
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rounded Liquid Glass Lightbox */}
      <AnimatePresence>
        {selected && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReduced ? 0 : 0.35, ease: EASE }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: prefersReduced ? 0 : 0.45, ease: EASE }}
              className="liquid-glass relative z-10 w-full max-w-[840px] overflow-hidden rounded-3xl p-4 text-white md:p-6"
            >
              <div className="mb-4 flex items-center justify-between gap-4 px-1">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2997ff]">
                    {selected.category}
                  </p>
                  <h3 className="mt-0.5 font-sans text-[20px] font-semibold text-white">
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Tutup galeri"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[14px] text-white/80 transition-colors hover:border-[#2997ff] hover:text-[#2997ff]"
                >
                  ✕
                </button>
              </div>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.src}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-4 px-1 text-[13.5px] leading-[1.65] text-white/75">
                {selected.caption}
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
