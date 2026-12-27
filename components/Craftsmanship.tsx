"use client";

import { useState } from "react";
import { motion } from "framer-motion";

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

  const toggleCard = (code: string) => {
    setActiveCode((prev) => (prev === code ? null : code));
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {CRAFT_CARDS.map((card, idx) => {
            const isActive = activeCode === card.code;

            return (
              <motion.article
                key={card.code}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.85,
                  delay: (idx % 2) * 0.08,
                  ease: EASE,
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleCard(card.code)}
                  aria-expanded={isActive}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-2xl border border-black/[0.08] bg-black text-left shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]"
                >
                  {/* Sharp default image -> blurs and zooms smoothly on hover or tap */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.src}
                    alt={card.alt}
                    className={`h-full w-full object-cover transition-all duration-[450ms] ease-heritage group-hover:scale-[1.03] group-hover:blur-md ${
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
                    className={`pointer-events-none absolute inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-[450ms] ease-heritage group-hover:opacity-100 ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />

                  {/* Minimal default bottom bar */}
                  <div
                    className={`absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5 transition-all duration-[450ms] ease-heritage group-hover:translate-y-2 group-hover:opacity-0 md:p-6 ${
                      isActive ? "translate-y-2 opacity-0" : "opacity-100"
                    }`}
                  >
                    <div>
                      <p className="label-caps text-[10px] text-[#f5f2eb]/90">
                        {card.code} · {card.title}
                      </p>
                      <p className="mt-1 text-[12px] text-[#f5f2eb]/55">
                        {card.material}
                      </p>
                    </div>
                    <span className="label-caps shrink-0 text-[9.5px] text-[#b89c68]">
                      + Detail
                    </span>
                  </div>

                  {/* Interactive Material Overlay on Hover / Tap */}
                  <div
                    className={`absolute inset-0 z-20 flex flex-col justify-center p-6 transition-all duration-[450ms] ease-heritage group-hover:translate-y-0 group-hover:opacity-100 md:p-8 ${
                      isActive
                        ? "translate-y-0 opacity-100"
                        : "translate-y-3 opacity-0"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 border-b border-white/15 pb-3">
                      <span className="label-caps text-[10px] text-[#b89c68]">
                        {card.code} · {card.title}
                      </span>
                      <span className="text-[11px] text-[#f5f2eb]/60">
                        {card.material}
                      </span>
                    </div>

                    <h3 className="mt-4 font-serif text-[20px] font-light leading-[1.3] text-[#f5f2eb] md:text-[24px]">
                      {card.subtitle}
                    </h3>

                    <p className="mt-3 text-[13px] leading-[1.7] text-[#f5f2eb]/75 md:text-[14px]">
                      {card.description}
                    </p>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
