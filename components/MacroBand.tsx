"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

export default function MacroBand() {
  const containerRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.08, 1.03, 1.08]);

  return (
    <section
      ref={containerRef}
      aria-label="Fotografi makro material Kayu Pir Perak dan trim grafit"
      className="relative w-full overflow-hidden bg-[#060606]"
    >
      <div className="relative h-[68vh] min-h-[460px] w-full overflow-hidden md:h-[82vh] md:min-h-[620px]">
        <motion.div
          style={prefersReduced ? undefined : { y, scale }}
          className="absolute inset-[-10%] will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/macro-pearwood.png"
            alt="Detail makro serat Kayu Pir Perak bertemu trim grafit gelap dan kain abu-abu arang"
            className="h-full w-full object-cover object-center [filter:sepia(0.18)_saturate(0.72)_contrast(1.06)_brightness(0.9)]"
          />
        </motion.div>

        {/* Subtle obsidian edge vignette for seamless transition into page background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, #060606 0%, rgba(6,6,6,0.12) 22%, rgba(6,6,6,0.08) 76%, #060606 100%)",
          }}
        />

        <div className="relative z-10 mx-auto flex h-full max-w-[1280px] flex-col justify-end px-6 pb-14 md:px-12 md:pb-20 lg:px-16">
          <div className="max-w-[560px]">
            <p className="label-caps mb-4 text-brass">Studi Material 01</p>
            <p className="font-serif text-[28px] font-light leading-[1.18] text-ivory/90 md:text-[42px]">
              Serat Kayu Pir Perak yang hangat, diputus tegas oleh sudut grafit
              matte dan bidang kain abu-abu arang.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
