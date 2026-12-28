"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useSpring,
} from "framer-motion";

type FloatingTileSpec = {
  offsetX: number; // relative to half-width (-1 .. +1)
  offsetY: number; // relative to hero lower stage
  baseRot: number;
  scale: number;
  phase: number;
  glyph: string;
  glyphColor: string;
  backColor: string;
};

// 10 Kartu Mahjong 3D (5 kiri, 5 kanan) yang melayang dan berputar halus
const HERO_TILES: FloatingTileSpec[] = [
  // Kiri (5 kartu)
  {
    offsetX: -0.76,
    offsetY: -0.22,
    baseRot: -0.24,
    scale: 1.04,
    phase: 0.0,
    glyph: "中",
    glyphColor: "#9E3B33",
    backColor: "#3D4044",
  },
  {
    offsetX: -0.44,
    offsetY: 0.08,
    baseRot: -0.1,
    scale: 1.12,
    phase: 1.1,
    glyph: "東",
    glyphColor: "#1C1B19",
    backColor: "#4A4D52",
  },
  {
    offsetX: -0.84,
    offsetY: 0.34,
    baseRot: 0.16,
    scale: 0.92,
    phase: 2.3,
    glyph: "五",
    glyphColor: "#2B3A42",
    backColor: "#3D4044",
  },
  {
    offsetX: -0.22,
    offsetY: -0.16,
    baseRot: 0.14,
    scale: 0.98,
    phase: 3.4,
    glyph: "一",
    glyphColor: "#2D5A43",
    backColor: "#4A4D52",
  },
  {
    offsetX: -0.52,
    offsetY: 0.48,
    baseRot: -0.18,
    scale: 0.88,
    phase: 4.5,
    glyph: "南",
    glyphColor: "#1C1B19",
    backColor: "#3D4044",
  },
  // Kanan (5 kartu)
  {
    offsetX: 0.22,
    offsetY: -0.14,
    baseRot: -0.12,
    scale: 1.0,
    phase: 0.6,
    glyph: "發",
    glyphColor: "#2D5A43",
    backColor: "#4A4D52",
  },
  {
    offsetX: 0.46,
    offsetY: 0.12,
    baseRot: 0.12,
    scale: 1.12,
    phase: 1.8,
    glyph: "白",
    glyphColor: "#3E4A59",
    backColor: "#3D4044",
  },
  {
    offsetX: 0.78,
    offsetY: -0.2,
    baseRot: 0.24,
    scale: 1.02,
    phase: 2.9,
    glyph: "九",
    glyphColor: "#8C332B",
    backColor: "#4A4D52",
  },
  {
    offsetX: 0.84,
    offsetY: 0.34,
    baseRot: -0.16,
    scale: 0.92,
    phase: 3.9,
    glyph: "梅",
    glyphColor: "#9C7A42",
    backColor: "#3D4044",
  },
  {
    offsetX: 0.52,
    offsetY: 0.48,
    baseRot: 0.2,
    scale: 0.88,
    phase: 5.1,
    glyph: "北",
    glyphColor: "#1C1B19",
    backColor: "#4A4D52",
  },
];

function draw3DMahjongTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  glyph: string,
  glyphColor: string,
  backColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  const depthX = w * 0.13;
  const depthY = h * 0.1;
  const r = w * 0.16;

  // Soft shadow on Apple light background (#f5f5f7)
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
  ctx.shadowBlur = w * 0.32;
  ctx.shadowOffsetY = h * 0.15;
  ctx.fillStyle = backColor;
  roundRect(ctx, -w / 2 + depthX, -h / 2 + depthY, w, h, r);
  ctx.fill();
  ctx.restore();

  // 3D Extruded back layer
  ctx.fillStyle = backColor;
  roundRect(ctx, -w / 2 + depthX, -h / 2 + depthY, w, h, r);
  ctx.fill();

  // Mid bevel layer
  ctx.fillStyle = "#CFC8BC";
  roundRect(ctx, -w / 2 + depthX * 0.45, -h / 2 + depthY * 0.45, w, h, r);
  ctx.fill();

  // Ivory front face
  const faceGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  faceGrad.addColorStop(0, "#FAF6EE");
  faceGrad.addColorStop(1, "#E4DDD0");
  ctx.fillStyle = faceGrad;
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = Math.max(1, w * 0.022);
  ctx.stroke();

  if (glyph === "白") {
    ctx.strokeStyle = glyphColor;
    ctx.lineWidth = Math.max(1.5, w * 0.045);
    roundRect(ctx, -w * 0.32, -h * 0.32, w * 0.64, h * 0.64, r * 0.5);
    ctx.stroke();
  } else {
    ctx.fillStyle = glyphColor;
    ctx.font = `600 ${Math.round(w * 0.52)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, 0, h * 0.03);
  }

  ctx.restore();
}

function draw3DRedDie(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  pips: 5 | 6
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  const depth = size * 0.16;
  const r = size * 0.22;

  // Soft shadow on light background
  ctx.save();
  ctx.shadowColor = "rgba(120, 18, 18, 0.28)";
  ctx.shadowBlur = size * 0.42;
  ctx.shadowOffsetY = size * 0.2;
  ctx.fillStyle = "#6E1111";
  roundRect(ctx, -size / 2 + depth, -size / 2 + depth, size, size, r);
  ctx.fill();
  ctx.restore();

  // 3D Extruded dark crimson side/back
  ctx.fillStyle = "#7D1414";
  roundRect(ctx, -size / 2 + depth, -size / 2 + depth, size, size, r);
  ctx.fill();

  // Mid bevel
  ctx.fillStyle = "#A31C1C";
  roundRect(ctx, -size / 2 + depth * 0.45, -size / 2 + depth * 0.45, size, size, r);
  ctx.fill();

  // Glossy crimson red front face
  const faceGrad = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  faceGrad.addColorStop(0, "#E0312B");
  faceGrad.addColorStop(0.55, "#C21D1A");
  faceGrad.addColorStop(1, "#9B1513");
  ctx.fillStyle = faceGrad;
  roundRect(ctx, -size / 2, -size / 2, size, size, r);
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 220, 215, 0.45)";
  ctx.lineWidth = Math.max(1, size * 0.025);
  ctx.stroke();

  // Ivory pips
  const pipPositions: [number, number][] =
    pips === 5
      ? [
        [-0.25, -0.25],
        [0.25, -0.25],
        [0, 0],
        [-0.25, 0.25],
        [0.25, 0.25],
      ]
      : [
        [-0.25, -0.28],
        [0.25, -0.28],
        [-0.25, 0],
        [0.25, 0],
        [-0.25, 0.28],
        [0.25, 0.28],
      ];

  ctx.fillStyle = "#FAF6EE";
  const pipR = size * 0.088;
  for (const [px, py] of pipPositions) {
    ctx.beginPath();
    ctx.arc(px * size, py * size, pipR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawFloatingTiles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  idleTime: number,
  introElapsed: number
) {
  ctx.clearRect(0, 0, width, height);

  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;
  const cx = width * 0.5;
  // Dirapatkan ke atas mendekati teks & tombol
  const cy =
    height * (isMobile ? 0.58 : isTablet ? 0.49 : 0.56) - (isMobile ? 8 : 6);

  // Ukuran dasar kartu besar, lalu mengecil halus saat scroll
  const scrollScale = 1.06 - progress * 0.62;
  const baseW =
    Math.min(
      width * (isMobile ? 0.155 : isTablet ? 0.125 : 0.095),
      height * (isMobile ? 0.14 : isTablet ? 0.145 : 0.16),
      118
    ) * scrollScale;
  const baseH = baseW * 1.38;

  const spreadX =
    Math.min(width * (isMobile ? 0.45 : 0.42), 540) * (1 - progress * 0.35);
  const spreadY =
    Math.min(height * (isMobile ? 0.18 : isTablet ? 0.21 : 0.21), 195) *
    (1 - progress * 0.35);

  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

  for (const spec of HERO_TILES) {
    // Stagger halus: kartu lebih dekat tengah muncul sedikit lebih dulu lalu melebar lembut ke samping
    const distNorm = Math.min(1, Math.abs(spec.offsetX));
    const delay = distNorm * 0.22;
    const rawT = Math.max(0, Math.min(1, (introElapsed - delay) / 1.15));
    const intro = easeOutCubic(rawT);

    const bobY = Math.sin(idleTime * 1.2 + spec.phase) * (baseH * 0.14) * intro;
    const driftX = Math.cos(idleTime * 0.85 + spec.phase) * (baseW * 0.1) * intro;
    const rotOsc = Math.sin(idleTime * 0.95 + spec.phase) * 0.09 * intro;

    const tx = cx + spec.offsetX * spreadX * intro + driftX;
    const ty = cy + spec.offsetY * spreadY * intro + bobY;
    const introScale = 0.28 + 0.72 * intro;
    const tw = baseW * spec.scale * introScale;
    const th = baseH * spec.scale * introScale;
    const trot =
      (spec.baseRot + (1 - intro) * -Math.sign(spec.offsetX) * 0.45) +
      rotOsc +
      Math.sign(spec.offsetX) * progress * 0.28;

    ctx.save();
    ctx.globalAlpha = Math.min(1, intro * 1.25);
    draw3DMahjongTile(
      ctx,
      tx,
      ty,
      tw,
      th,
      trot,
      spec.glyph,
      spec.glyphColor,
      spec.backColor
    );
    ctx.restore();
  }

  // 2 Dadu Merah 3D Beranimasi muncul dari tengah dan melebar lembut
  const dieSize = baseW * 0.62;
  const dieSpecs: {
    dx: number;
    dy: number;
    baseRot: number;
    phase: number;
    pips: 5 | 6;
  }[] = [
      { dx: -dieSize * 0.72, dy: baseH * 0.16, baseRot: -0.22, phase: 0.4, pips: 5 },
      { dx: dieSize * 0.72, dy: baseH * 0.34, baseRot: 0.24, phase: 2.1, pips: 6 },
    ];

  const dieRaw = Math.max(0, Math.min(1, introElapsed / 1.05));
  const dieIntro = easeOutCubic(dieRaw);

  for (const d of dieSpecs) {
    const bobY = Math.sin(idleTime * 1.45 + d.phase) * (dieSize * 0.22) * dieIntro;
    const driftX = Math.cos(idleTime * 1.05 + d.phase) * (dieSize * 0.12) * dieIntro;
    const rotOsc = Math.sin(idleTime * 1.15 + d.phase) * 0.16 * dieIntro;
    const dieScale = 0.25 + 0.75 * dieIntro;

    ctx.save();
    ctx.globalAlpha = Math.min(1, dieIntro * 1.25);
    draw3DRedDie(
      ctx,
      cx + d.dx * dieIntro + driftX,
      cy + d.dy * dieIntro + bobY,
      dieSize * dieScale,
      d.baseRot + (1 - dieIntro) * 0.7 + rotOsc + progress * 0.6,
      d.pips
    );
    ctx.restore();
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export default function HeroSequence() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();

  const [paused, setPaused] = useState(false);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    mass: 0.45,
  });

  const stageOpacity = useTransform(scrollYProgress, [0, 0.58, 0.96], [1, 1, 0]);
  const stageBlur = useTransform(
    scrollYProgress,
    [0.52, 0.96],
    ["blur(0px)", "blur(18px)"]
  );
  const headerOpacity = useTransform(scrollYProgress, [0, 0.42], [1, 0]);
  const headerY = useTransform(scrollYProgress, [0, 0.42], [0, -32]);

  useEffect(() => {
    targetProgressRef.current = scrollYProgress.get();
    return scrollYProgress.on("change", (v) => {
      targetProgressRef.current = v;
    });
  }, [scrollYProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let idleTime = 0;
    const mountStart = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      currentProgressRef.current = current + (target - current) * 0.1;

      if (!pausedRef.current && !prefersReduced) {
        idleTime += 0.016;
      }

      const introElapsed = prefersReduced
        ? 2
        : (performance.now() - mountStart) / 1000;

      drawFloatingTiles(
        ctx,
        width,
        height,
        prefersReduced ? 0.1 : currentProgressRef.current,
        idleTime,
        introElapsed
      );
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReduced]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative z-10 -mb-[100dvh] h-[210vh] w-full bg-[#f5f5f7]"
      aria-label="Songxia Putih Bulan Hero"
    >
      <motion.div
        style={{ opacity: stageOpacity, filter: stageBlur }}
        className="sticky top-0 flex h-[100dvh] w-full flex-col items-center justify-start overflow-hidden bg-[#f5f5f7] pt-3 will-change-[opacity,filter] sm:pt-4 lg:pt-6"
      >
        {/* Apple-style Centered Header */}
        <motion.div
          style={{ opacity: headerOpacity, y: headerY }}
          className="relative z-20 mx-auto max-w-[780px] px-6 pt-[128px] text-center sm:pt-[142px] lg:pt-[98px]"
        >
          <h1 className="font-sans text-[36px] font-semibold leading-[1.06] tracking-[-0.03em] text-[#1d1d1f] sm:text-[48px] md:text-[60px]">
            Songxia Putih Bulan
          </h1>
          <p className="mx-auto mt-2 max-w-[540px] font-sans text-[16px] font-normal leading-[1.4] text-[#1d1d1f]/85 md:mt-2.5 md:text-[21px]">
            Peredam kebisingan mekanis dan kain arang matte, terbaik di ruang duduk.
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 md:mt-5">
            <a
              href="#konsultasi"
              className="rounded-full border border-[#1C1B19] bg-[#1C1B19] px-5 py-2 text-[14px] font-medium text-white transition-colors duration-300 hover:border-[#32302C] hover:bg-[#32302C]"
            >
              Konsultasi
            </a>

            <a
              href="#reservasi"
              className="rounded-full border border-[#D4B16A] bg-[#D4B16A] px-5 py-2 text-[14px] font-medium text-[#14110D] transition-colors duration-300 hover:border-[#E5C687] hover:bg-[#E5C687]"
            >
              Reservasi
            </a>
          </div>
        </motion.div>

        {/* Sinematik Canvas: 10 Kartu Mahjong 3D Beranimasi */}
        <div className="pointer-events-none absolute inset-0 z-10">
          <canvas ref={canvasRef} className="h-full w-full" />
        </div>

        {/* Progress hairline tipis */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-black/[0.05]"
        >
          <motion.div
            style={{
              scaleX: smoothProgress,
              transformOrigin: "0% 50%",
            }}
            className="h-full w-full bg-[#0071e3]"
          />
        </div>
      </motion.div>
    </section>
  );
}
