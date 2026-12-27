"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

type SpecRow = {
  index: string;
  label: string;
  value: string;
  detail: string;
};

const SPEC_ROWS: SpecRow[] = [
  {
    index: "01",
    label: "Dimensi Terbuka",
    value: "960 × 960 × 760 mm",
    detail: "Proporsi persegi klasik untuk empat kursi ruang tamu standar.",
  },
  {
    index: "02",
    label: "Dimensi Lipat",
    value: "960 × 440 × 1.060 mm",
    detail:
      "Engsel pengunci ganda merapat vertikal; menyisakan kurang dari setengah tapak lantai.",
  },
  {
    index: "03",
    label: "Material Kabinet",
    value: "Kayu Pir Perak",
    detail:
      "Veneer serat lurus bernuansa perak hangat dengan trim bumper sudut grafit gelap anodized.",
  },
  {
    index: "04",
    label: "Permukaan Permainan",
    value: "Kain Abu-Abu Arang",
    detail:
      "Wol felt tenun padat matte tanpa pantulan cahaya; meredam gema tumbukan ubin.",
  },
  {
    index: "05",
    label: "Sistem Ubin",
    value: "144 Ubin Putih Gading / Abu-Abu Es",
    detail:
      "Empat jalur angkat sinkron dengan modul kontrol melingkar tanam beraksen kuningan tipis.",
  },
  {
    index: "06",
    label: "Pedestal & Mobilitas",
    value: "Kolom Baja & Roda Pengunci Matte Black",
    detail:
      "Pedestal tengah berpusat beban rendah dengan empat roda putar berpengunci kaki senyap.",
  },
  {
    index: "07",
    label: "Siklus Pengocokan",
    value: "± 38 Detik — < 46 dB",
    detail:
      "Motor brushed-less terisolasi karet agar percakapan ruang tetap tanpa gangguan.",
  },
  {
    index: "08",
    label: "Daya & Berat Bersih",
    value: "220–240 V / 60 W · 72 kg",
    detail:
      "Kabel daya tersembunyi pada kaki pedestal dengan pengaman lonjakan terpadu.",
  },
];

export default function SpecSheet() {
  return (
    <section
      id="meja"
      className="relative scroll-mt-16 bg-[#060606] px-6 py-28 md:px-12 md:py-40 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.0, ease: EASE }}
          className="mb-16 grid grid-cols-1 gap-8 md:mb-24 md:grid-cols-12 md:items-end"
        >
          <div className="md:col-span-7">
            <p className="label-caps mb-5 text-brass">Lembar Spesifikasi</p>
            <h2 className="font-serif text-[36px] font-light leading-[1.08] tracking-[-0.02em] text-ivory/90 md:text-[56px]">
              Ukuran dan material,
              <br />
              tanpa tambahan yang berlebih.
            </h2>
          </div>
          <div className="md:col-span-5 md:pb-2 md:text-right">
            <p className="text-[14px] leading-[1.7] text-ivory/55 md:ml-auto md:max-w-[340px]">
              Setiap komponen Model Lipat Putih Bulan dirancang untuk hidup
              berdampingan dengan furnitur kayu, batu alam, dan pencahayaan
              hangat ruang hunian modern.
            </p>
          </div>
        </motion.div>

        <div className="border-t border-brass/40">
          {SPEC_ROWS.map((row, idx) => (
            <motion.div
              key={row.index}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.85,
                delay: Math.min(idx * 0.04, 0.28),
                ease: EASE,
              }}
              className="grid grid-cols-1 gap-3 border-b border-ivory/[0.12] py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:py-8"
            >
              <div className="flex items-baseline gap-5 md:col-span-4">
                <span className="font-sans text-[11px] tracking-[0.18em] text-brass tabular-nums">
                  {row.index}
                </span>
                <span className="label-caps text-ivory/55">{row.label}</span>
              </div>
              <div className="font-serif text-[22px] font-light leading-[1.2] text-ivory/90 md:col-span-4 md:text-[24px]">
                {row.value}
              </div>
              <p className="text-[13.5px] leading-[1.65] text-ivory/55 md:col-span-4">
                {row.detail}
              </p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.0, ease: EASE }}
          className="mt-10 flex flex-col justify-between gap-4 text-[12px] text-ivory/40 sm:flex-row"
        >
          <span>Ref. SX-PB-01 · Edisi Putih Bulan</span>
          <span>Toleransi produksi kabinet ± 1,5 mm</span>
        </motion.div>
      </div>
    </section>
  );
}
