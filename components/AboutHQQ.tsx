"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const PILLARS = [
  {
    number: "01",
    title: "Presisi Mekanis",
    body: "Setiap jalur ubin, engsel lipat, dan bantalan kuningan dikalibrasi ulang satu per satu sebelum keluar dari bengkel perakitan.",
  },
  {
    number: "02",
    title: "Keheningan Ruang",
    body: "Material dipilih untuk meredam cahaya dan suara—kain abu-abu arang matte, motor senyap di bawah 46 dB, dan roda pengunci karet padat.",
  },
  {
    number: "03",
    title: "Daya Tahan Jangka Panjang",
    body: "Struktur baja anodized dan veneer Kayu Pir Perak dirancang agar meja tetap terasa tenang dan kokoh selama bertahun-tahun pemakaian.",
  },
];

export default function AboutHQQ() {
  return (
    <section
      id="hqq"
      className="scroll-mt-14 bg-white px-6 py-12 text-[#1d1d1f] md:px-12 md:py-16 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="mx-auto flex max-w-[780px] flex-col items-center gap-8 text-center lg:grid lg:max-w-none lg:grid-cols-12 lg:items-stretch lg:gap-14 lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="flex flex-col items-center lg:col-span-5 lg:items-start"
          >
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#9A742B]">
              Tentang Kami
            </p>
            <div className="pt-5 lg:flex lg:w-full lg:flex-1 lg:items-center lg:justify-center lg:pt-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hqq-logo.png"
                alt="Logo HQQ 华麒乾"
                className="mx-auto h-auto w-full max-w-[240px] object-contain mix-blend-multiply md:max-w-[280px] lg:h-full lg:max-h-[340px] lg:w-auto lg:max-w-full"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, delay: 0.08, ease: EASE }}
            className="space-y-5 text-[16px] leading-[1.75] text-[#424245] lg:col-span-7 lg:flex lg:flex-col lg:justify-center"
          >
            <p className="text-center font-sans text-[22px] font-semibold leading-[1.35] tracking-tight text-[#1d1d1f] md:text-[26px] lg:text-left">
              Kami percaya meja mahjong tidak harus disembunyikan di ruang
              terpisah.
            </p>
            <p className="text-justify">
              HQQ lahir dari satu pertanyaan sederhana: mengapa sebuah benda
              yang menyatukan keluarga dan sahabat selama berjam-jam sering
              dirancang seperti perangkat plastik yang bising dan mencolok?
              Melalui lini Songxia, HQQ menghadirkan kembali tradisi meja
              otomatis sebagai objek arsitektural yang tenang di tengah ruang
              tamu modern.
            </p>
            <p className="text-justify">
              Setiap keputusan—dari warna kain abu-abu arang tanpa pantulan,
              pilihan ubin putih gading berpunggung abu-abu es, hingga garis
              halus di tengah panel—diarahkan agar teknologi bekerja di balik
              layar dan percakapan tetap menjadi pusat perhatian.
            </p>
          </motion.div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:mt-12 md:grid-cols-3 md:gap-6">
          {PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, delay: idx * 0.08, ease: EASE }}
              className="rounded-3xl border border-black/[0.06] bg-[#f5f5f7] p-6 md:p-8"
            >
              <span className="font-sans text-[12px] font-semibold tracking-[0.14em] text-[#9A742B] tabular-nums">
                {pillar.number}
              </span>
              <h3 className="mt-3 font-sans text-[21px] font-semibold text-[#1d1d1f]">
                {pillar.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-[1.65] text-[#6e6e73]">
                {pillar.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
