"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

const FRAME_COUNT = 51;

function pad3(n: number) {
  return String(n).padStart(3, "0");
}

function frameUrl(idx: number) {
  return `/sequence/hqq-tiles/frame-${pad3(idx + 1)}.webp`;
}

type Decoded = ImageBitmap | HTMLImageElement;

function drawContain(
  ctx: CanvasRenderingContext2D,
  frame: Decoded,
  cw: number,
  ch: number
) {
  ctx.fillStyle = "#060606";
  ctx.fillRect(0, 0, cw, ch);

  const fw =
    frame instanceof ImageBitmap ? frame.width : frame.naturalWidth || frame.width;
  const fh =
    frame instanceof ImageBitmap
      ? frame.height
      : frame.naturalHeight || frame.height;
  if (!fw || !fh) return;

  const scale = Math.min(cw / fw, ch / fh) * 0.96;
  const dw = fw * scale;
  const dh = fh * scale;
  ctx.drawImage(frame, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
}

export default function TileFallTransition() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  const framesRef = useRef<(Decoded | null)[]>([]);
  const lastIdxRef = useRef(-1);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const [ready, setReady] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Inner pin scrub progress (0 at start of pin -> 1 at end of pin)
  const { scrollYProgress: pinProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Atmospheric blur transition entering from Hero and exiting to Catalog
  const blurFilter = useTransform(
    scrollYProgress,
    [0, 0.22, 0.78, 1],
    ["blur(22px)", "blur(0px)", "blur(0px)", "blur(18px)"]
  );
  const mediaOpacity = useTransform(
    scrollYProgress,
    [0, 0.20, 0.80, 1],
    [0.25, 1, 1, 0.25]
  );

  // Subtle caption reveal as tiles cascade into HQQ emblem
  const copyEarlyOpacity = useTransform(pinProgress, [0.05, 0.20, 0.42, 0.54], [0, 1, 1, 0]);
  const copyEarlyY = useTransform(pinProgress, [0.05, 0.20, 0.54], [20, 0, -16]);

  const copyLateOpacity = useTransform(pinProgress, [0.56, 0.72, 1], [0, 1, 1]);
  const copyLateY = useTransform(pinProgress, [0.56, 0.72, 1], [20, 0, 0]);

  useEffect(() => {
    targetRef.current = pinProgress.get();
    return pinProgress.on("change", (v) => {
      targetRef.current = v;
    });
  }, [pinProgress]);

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    framesRef.current = new Array(FRAME_COUNT).fill(null);
    lastIdxRef.current = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const tw = Math.max(1, Math.round(rect.width * dpr));
      const th = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
        lastIdxRef.current = -1;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    const findNearest = (idx: number): Decoded | null => {
      const arr = framesRef.current;
      if (arr[idx]) return arr[idx];
      for (let d = 1; d < FRAME_COUNT; d++) {
        if (idx - d >= 0 && arr[idx - d]) return arr[idx - d];
        if (idx + d < FRAME_COUNT && arr[idx + d]) return arr[idx + d];
      }
      return null;
    };

    const draw = (idx: number, force = false) => {
      if (!force && idx === lastIdxRef.current) return;
      const frame = findNearest(idx);
      if (!frame) return;
      drawContain(ctx, frame, canvas.width, canvas.height);
      lastIdxRef.current = idx;
    };

    // Priority order: start, end, middle, then stride refinement
    const order: number[] = [];
    const seen = new Set<number>();
    const add = (i: number) => {
      const c = Math.max(0, Math.min(FRAME_COUNT - 1, i));
      if (!seen.has(c)) {
        seen.add(c);
        order.push(c);
      }
    };
    add(0);
    add(FRAME_COUNT - 1);
    add(Math.floor(FRAME_COUNT / 2));
    for (const s of [8, 4, 2, 1]) {
      for (let i = 0; i < FRAME_COUNT; i += s) add(i);
    }

    let cursor = 0;
    const decode = async (url: string): Promise<Decoded | null> => {
      try {
        const res = await fetch(url);
        if (!res.ok) return null;
        const blob = await res.blob();
        if (typeof createImageBitmap === "function") {
          return await createImageBitmap(blob);
        }
        return await new Promise<HTMLImageElement | null>((resolve) => {
          const obj = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            URL.revokeObjectURL(obj);
            resolve(img);
          };
          img.onerror = () => {
            URL.revokeObjectURL(obj);
            resolve(null);
          };
          img.src = obj;
        });
      } catch {
        return null;
      }
    };

    const worker = async () => {
      while (!cancelled && cursor < order.length) {
        const idx = order[cursor++];
        const frame = await decode(frameUrl(idx));
        if (cancelled) {
          if (frame && typeof ImageBitmap !== "undefined" && frame instanceof ImageBitmap) {
            frame.close();
          }
          return;
        }
        if (frame) {
          framesRef.current[idx] = frame;
          if (idx === 0) {
            setReady(true);
            draw(0, true);
          } else if (lastIdxRef.current === -1) {
            draw(Math.round(currentRef.current * (FRAME_COUNT - 1)), true);
          }
        }
      }
    };
    for (let i = 0; i < 4; i++) void worker();

    let rafId = 0;
    const tick = () => {
      if (cancelled) return;
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.0002) {
        currentRef.current += diff * 0.14;
      } else {
        currentRef.current = targetRef.current;
      }
      const idx = Math.max(
        0,
        Math.min(FRAME_COUNT - 1, Math.round(currentRef.current * (FRAME_COUNT - 1)))
      );
      draw(idx);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      framesRef.current.forEach((f) => {
        if (f && typeof ImageBitmap !== "undefined" && f instanceof ImageBitmap) {
          f.close();
        }
      });
      framesRef.current = [];
    };
  }, [prefersReduced]);

  if (prefersReduced) {
    return (
      <section
        aria-label="Transisi identitas HQQ"
        className="relative flex min-h-[80vh] w-full items-center justify-center bg-[#060606] px-6 py-24"
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-12 md:grid-cols-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={frameUrl(FRAME_COUNT - 1)}
            alt="Ubin mahjong jatuh membentuk identitas HQQ"
            className="mx-auto max-h-[60vh] w-auto object-contain"
          />
          <div>
            <p className="label-caps mb-4 text-brass">Identitas · HQQ</p>
            <h2 className="font-serif text-[36px] font-light leading-[1.12] text-ivory/90 md:text-[48px]">
              Ritme ubin jatuh yang menjadi tanda tangan.
            </h2>
            <p className="mt-5 max-w-[400px] text-[14.5px] leading-[1.75] text-ivory/55">
              Setiap keping putih gading dirancang oleh HQQ untuk bertemu dalam
              keseimbangan bobot, bunyi, dan sentuhan.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Animasi ubin mahjong jatuh membentuk logo HQQ"
      className="relative h-[220vh] w-full bg-[#060606]"
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden bg-[#060606]">
        {/* Top & bottom soft obsidian fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 bg-gradient-to-b from-[#060606] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-36 bg-gradient-to-t from-[#060606] to-transparent"
        />

        {/* Blur-transitioning falling-tiles canvas */}
        <motion.div
          style={{ filter: blurFilter, opacity: mediaOpacity }}
          className="relative h-full w-full will-change-[filter,opacity]"
        >
          <canvas
            ref={canvasRef}
            className={`h-full w-full transition-opacity duration-700 ease-heritage ${
              ready ? "opacity-100" : "opacity-0"
            }`}
          />
        </motion.div>

        {/* Left poetic note during early cascade */}
        <motion.div
          style={{ opacity: copyEarlyOpacity, y: copyEarlyY }}
          className="pointer-events-none absolute inset-x-0 bottom-14 z-30 px-6 text-center md:inset-y-0 md:left-0 md:right-auto md:flex md:max-w-[380px] md:flex-col md:justify-center md:pl-12 md:text-left lg:pl-16"
        >
          <p className="label-caps mb-3 text-brass">Transisi · 华麒乾</p>
          <h2 className="font-serif text-[28px] font-light leading-[1.15] text-ivory/90 md:text-[38px]">
            Setiap keping jatuh pada tempatnya.
          </h2>
          <p className="mx-auto mt-3.5 max-w-[300px] text-[13.5px] leading-[1.7] text-ivory/55 md:mx-0">
            Dari presisi suara ubin hingga keseimbangan putaran mesin di balik
            bidang kain gelap.
          </p>
        </motion.div>

        {/* Right note when HQQ mark settles */}
        <motion.div
          style={{ opacity: copyLateOpacity, y: copyLateY }}
          className="pointer-events-none absolute inset-x-0 bottom-14 z-30 px-6 text-center md:inset-y-0 md:left-auto md:right-0 md:flex md:max-w-[380px] md:flex-col md:justify-center md:pr-12 md:text-right lg:pr-16"
        >
          <p className="label-caps mb-3 text-brass">Dipersembahkan Oleh</p>
          <h2 className="font-serif text-[32px] font-light leading-[1.1] text-ivory/90 md:text-[42px]">
            HQQ · 华麒乾
          </h2>
          <p className="mx-auto mt-3.5 max-w-[300px] text-[13.5px] leading-[1.7] text-ivory/55 md:ml-auto md:mr-0">
            Koleksi furnitur dan meja mahjong otomatis untuk ruang hunian modern
            yang menghargai ketenangan.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
