"use client";

import { useState, FormEvent } from "react";
import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function PrivateAppointment() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    nama: "",
    email: "",
    kota: "",
    jadwal: "Jakarta — Kunjungan Privat",
    catatan: "",
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!formData.nama.trim() || !formData.email.trim()) return;
    setSubmitted(true);
  };

  return (
    <section
      id="reservasi"
      className="scroll-mt-14 bg-[#f5f5f7] px-6 py-12 text-[#1d1d1f] md:px-12 md:py-16 lg:px-16"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.9, ease: EASE }}
            className="md:col-span-5"
          >
            <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0071e3]">
              Private Appointment
            </p>
            <h2 className="mt-2 font-sans text-[34px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1d1d1f] md:text-[46px]">
              Reservasi sesi pengenalan pribadi.
            </h2>
            <p className="mt-5 max-w-[380px] text-[15px] leading-[1.7] text-[#6e6e73]">
              Setiap unit Model Lipat Putih Bulan dikalibrasi secara individual
              sebelum pengiriman. Jadwalkan kunjungan tertutup di ruang pamer
              atau konsultasi virtual bersama spesialis furnitur Songxia.
            </p>

            <div className="mt-10 space-y-4 border-t border-black/10 pt-6 text-[13px]">
              <div className="flex justify-between gap-4">
                <span className="font-medium text-[#6e6e73]">Alokasi</span>
                <span className="font-medium text-[#1d1d1f]">
                  Batch Kuartal I · Terbatas
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-medium text-[#6e6e73]">Estimasi</span>
                <span className="font-medium text-[#1d1d1f]">
                  4–6 Minggu Kalibrasi
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="font-medium text-[#6e6e73]">Garansi</span>
                <span className="font-medium text-[#1d1d1f]">
                  3 Tahun Mekanisme Inti
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
            className="liquid-glass-light rounded-3xl p-6 md:col-span-6 md:col-start-7 md:p-8"
          >
            {submitted ? (
              <div className="py-6">
                <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#0071e3]">
                  Permintaan Diterima
                </p>
                <h3 className="mt-2 font-sans text-[28px] font-semibold text-[#1d1d1f]">
                  Terima kasih, {formData.nama}.
                </h3>
                <p className="mt-3 max-w-[440px] text-[15px] leading-[1.65] text-[#6e6e73]">
                  Tim concierge Songxia akan menghubungi{" "}
                  <span className="font-medium text-[#1d1d1f]">
                    {formData.email}
                  </span>{" "}
                  dalam satu hari kerja untuk mengonfirmasi jadwal{" "}
                  <span className="font-medium text-[#1d1d1f]">
                    {formData.jadwal}
                  </span>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      nama: "",
                      email: "",
                      kota: "",
                      jadwal: "Jakarta — Kunjungan Privat",
                      catatan: "",
                    });
                  }}
                  className="mt-7 rounded-full bg-[#0071e3] px-6 py-2.5 text-[13px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                >
                  Kirim permintaan lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-[12px] font-medium text-[#1d1d1f]">
                      Nama Lengkap
                    </span>
                    <input
                      type="text"
                      required
                      value={formData.nama}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          nama: e.target.value,
                        }))
                      }
                      placeholder="Nama Anda"
                      className="w-full rounded-xl border border-black/15 bg-white/80 px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071e3] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-[12px] font-medium text-[#1d1d1f]">
                      Alamat Email
                    </span>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="nama@domain.com"
                      className="w-full rounded-xl border border-black/15 bg-white/80 px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071e3] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-[12px] font-medium text-[#1d1d1f]">
                      Kota
                    </span>
                    <input
                      type="text"
                      value={formData.kota}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          kota: e.target.value,
                        }))
                      }
                      placeholder="Jakarta, Surabaya, Bandung..."
                      className="w-full rounded-xl border border-black/15 bg-white/80 px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071e3] focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-[12px] font-medium text-[#1d1d1f]">
                      Format Sesi
                    </span>
                    <select
                      value={formData.jadwal}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          jadwal: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-black/15 bg-white/80 px-4 py-3 text-[14px] text-[#1d1d1f] focus:border-[#0071e3] focus:outline-none"
                    >
                      <option value="Jakarta — Kunjungan Privat">
                        Jakarta — Kunjungan Privat
                      </option>
                      <option value="Surabaya — Kunjungan Privat">
                        Surabaya — Kunjungan Privat
                      </option>
                      <option value="Konsultasi Video Pribadi">
                        Konsultasi Video Pribadi
                      </option>
                    </select>
                  </label>
                </div>

                <label className="block">
                  <span className="mb-2 block text-[12px] font-medium text-[#1d1d1f]">
                    Catatan Ruang (Opsional)
                  </span>
                  <textarea
                    rows={3}
                    value={formData.catatan}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        catatan: e.target.value,
                      }))
                    }
                    placeholder="Ukuran ruang, nuansa kayu sekitar, atau waktu yang diinginkan."
                    className="w-full resize-none rounded-xl border border-black/15 bg-white/80 px-4 py-3 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0071e3] focus:outline-none"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full rounded-full bg-[#0071e3] px-8 py-3.5 text-[13px] font-medium text-white transition-colors duration-300 hover:bg-[#0077ed]"
                >
                  Ajukan Private Appointment
                </button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
