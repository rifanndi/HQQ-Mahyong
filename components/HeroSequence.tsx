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

type DiePalette = "crimson" | "sapphire";

type Vec3 = [number, number, number];

type DieFaceValues = {
  top: 1 | 2 | 3 | 4 | 5 | 6;
  front: 1 | 2 | 3 | 4 | 5 | 6;
  right: 1 | 2 | 3 | 4 | 5 | 6;
  bottom: 1 | 2 | 3 | 4 | 5 | 6;
  left: 1 | 2 | 3 | 4 | 5 | 6;
  back: 1 | 2 | 3 | 4 | 5 | 6;
};

type DieThemeConfig = {
  shadowRgb: string;
  baseRgb: [number, number, number];
  highlightRgb: [number, number, number];
  deepRgb: [number, number, number];
  pipRecess: string;
  pipFill: string;
};

const DIE_THEMES: Record<DiePalette, DieThemeConfig> = {
  crimson: {
    shadowRgb: "52, 14, 12",
    baseRgb: [194, 44, 36],
    highlightRgb: [232, 92, 78],
    deepRgb: [108, 18, 16],
    pipRecess: "rgba(64, 10, 9, 0.3)",
    pipFill: "rgba(252, 250, 247, 0.97)",
  },
  sapphire: {
    shadowRgb: "14, 28, 58",
    baseRgb: [40, 96, 186],
    highlightRgb: [94, 152, 230],
    deepRgb: [18, 42, 96],
    pipRecess: "rgba(10, 24, 58, 0.3)",
    pipFill: "rgba(250, 252, 255, 0.97)",
  },
};

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] {
  const k = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * k),
    Math.round(a[1] + (b[1] - a[1]) * k),
    Math.round(a[2] + (b[2] - a[2]) * k),
  ];
}

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

function normalizeVec3(v: Vec3): Vec3 {
  const len = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function dotVec3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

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
    glyphColor: "#8F342D",
    backColor: "#3D4044",
  },
  {
    offsetX: -0.44,
    offsetY: 0.08,
    baseRot: -0.1,
    scale: 1.12,
    phase: 1.1,
    glyph: "東",
    glyphColor: "#242321",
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
    glyphColor: "#2D523E",
    backColor: "#4A4D52",
  },
  {
    offsetX: -0.52,
    offsetY: 0.48,
    baseRot: -0.18,
    scale: 0.88,
    phase: 4.5,
    glyph: "南",
    glyphColor: "#242321",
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
    glyphColor: "#2D523E",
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
    glyphColor: "#843029",
    backColor: "#4A4D52",
  },
  {
    offsetX: 0.84,
    offsetY: 0.34,
    baseRot: -0.16,
    scale: 0.92,
    phase: 3.9,
    glyph: "梅",
    glyphColor: "#8E6F3C",
    backColor: "#3D4044",
  },
  {
    offsetX: 0.52,
    offsetY: 0.48,
    baseRot: 0.2,
    scale: 0.88,
    phase: 5.1,
    glyph: "北",
    glyphColor: "#242321",
    backColor: "#4A4D52",
  },
];

// Membuat pola tekstur grain halus sekali saja agar performa tetap 60fps
function createMatteNoisePattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const off = document.createElement("canvas");
  off.width = 64;
  off.height = 64;
  const octx = off.getContext("2d");
  if (!octx) return null;

  const img = octx.createImageData(64, 64);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = 128 + (Math.random() - 0.5) * 44;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v - 4;
    d[i + 3] = Math.floor(Math.random() * 14);
  }
  octx.putImageData(img, 0, 0);
  return ctx.createPattern(off, "repeat");
}

function getPipLayout(value: number): [number, number][] {
  switch (value) {
    case 1:
      return [[0, 0]];
    case 2:
      return [
        [-0.46, -0.46],
        [0.46, 0.46],
      ];
    case 3:
      return [
        [-0.46, -0.46],
        [0, 0],
        [0.46, 0.46],
      ];
    case 4:
      return [
        [-0.46, -0.46],
        [0.46, -0.46],
        [-0.46, 0.46],
        [0.46, 0.46],
      ];
    case 5:
      return [
        [-0.46, -0.46],
        [0.46, -0.46],
        [0, 0],
        [-0.46, 0.46],
        [0.46, 0.46],
      ];
    case 6:
    default:
      return [
        [-0.48, -0.46],
        [0, -0.46],
        [0.48, -0.46],
        [-0.48, 0.46],
        [0, 0.46],
        [0.48, 0.46],
      ];
  }
}

// Rotasi 3D sejati (Euler X -> Y -> Z)
function rotate3D(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  let [x, y, z] = v;

  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = y * cx - z * sx;
  const z1 = y * sx + z * cx;
  y = y1;
  z = z1;

  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = x * cy + z * sy;
  const z2 = -x * sy + z * cy;
  x = x2;
  z = z2;

  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  const x3 = x * cz - y * sz;
  const y3 = x * sz + y * cz;

  return [x3, y3, z];
}

function project3D(v: Vec3, scale: number): { x: number; y: number; z: number } {
  const fov = 4.2;
  const factor = fov / (fov - v[2] * 0.45);
  return {
    x: v[0] * scale * factor,
    y: v[1] * scale * factor,
    z: v[2],
  };
}

function draw3DMahjongTile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rot: number,
  glyph: string,
  glyphColor: string,
  backColor: string,
  noisePattern: CanvasPattern | null
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  const depthX = w * 0.13;
  const depthY = h * 0.1;
  const r = w * 0.16;

  // 1. Bayangan jatuh lembut
  ctx.save();
  ctx.shadowColor = "rgba(28, 25, 22, 0.12)";
  ctx.shadowBlur = w * 0.48;
  ctx.shadowOffsetX = w * 0.12;
  ctx.shadowOffsetY = h * 0.18;
  ctx.fillStyle = backColor;
  roundRect(ctx, -w / 2 + depthX, -h / 2 + depthY, w, h, r);
  ctx.fill();
  ctx.restore();

  // Contact shadow
  ctx.save();
  ctx.shadowColor = "rgba(28, 25, 22, 0.08)";
  ctx.shadowBlur = w * 0.18;
  ctx.shadowOffsetX = w * 0.04;
  ctx.shadowOffsetY = h * 0.06;
  ctx.fillStyle = backColor;
  roundRect(ctx, -w / 2 + depthX, -h / 2 + depthY, w, h, r);
  ctx.fill();
  ctx.restore();

  // 2. 3D Extruded back layer
  const backGrad = ctx.createLinearGradient(
    -w / 2 + depthX,
    -h / 2 + depthY,
    w / 2 + depthX,
    h / 2 + depthY
  );
  backGrad.addColorStop(0, backColor);
  backGrad.addColorStop(1, "#2A2C2F");
  ctx.fillStyle = backGrad;
  roundRect(ctx, -w / 2 + depthX, -h / 2 + depthY, w, h, r);
  ctx.fill();

  // 3. Mid bevel layer
  ctx.fillStyle = "#C7BFB2";
  roundRect(ctx, -w / 2 + depthX * 0.45, -h / 2 + depthY * 0.45, w, h, r);
  ctx.fill();

  // 4. Ivory front face
  const faceGrad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  faceGrad.addColorStop(0, "#F3EEE4");
  faceGrad.addColorStop(0.55, "#EAE3D6");
  faceGrad.addColorStop(1, "#DDD5C6");
  ctx.fillStyle = faceGrad;
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.fill();

  if (noisePattern) {
    ctx.save();
    roundRect(ctx, -w / 2, -h / 2, w, h, r);
    ctx.clip();
    ctx.fillStyle = noisePattern;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  ctx.strokeStyle = "rgba(255, 252, 245, 0.42)";
  ctx.lineWidth = Math.max(1, w * 0.018);
  roundRect(ctx, -w / 2, -h / 2, w, h, r);
  ctx.stroke();

  ctx.strokeStyle = "rgba(60, 52, 42, 0.08)";
  ctx.lineWidth = Math.max(1, w * 0.015);
  roundRect(ctx, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, r * 0.94);
  ctx.stroke();

  // 5. Ukiran karakter
  ctx.save();
  ctx.globalAlpha = 0.92;
  if (glyph === "白") {
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = Math.max(1.5, w * 0.045);
    roundRect(ctx, -w * 0.32 + 0.8, -h * 0.32 + 0.8, w * 0.64, h * 0.64, r * 0.5);
    ctx.stroke();

    ctx.strokeStyle = glyphColor;
    ctx.lineWidth = Math.max(1.5, w * 0.045);
    roundRect(ctx, -w * 0.32, -h * 0.32, w * 0.64, h * 0.64, r * 0.5);
    ctx.stroke();
  } else {
    ctx.font = `600 ${Math.round(w * 0.52)}px Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.fillText(glyph, 0.7, h * 0.03 + 0.9);

    ctx.fillStyle = glyphColor;
    ctx.fillText(glyph, 0, h * 0.03);
  }
  ctx.restore();

  ctx.restore();
}

// Dadu 3D Kubus Tumpul dengan diffuse shading & shadow yang menyatu halus
function draw3DRoundedCubeDie(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotX: number,
  rotY: number,
  rotZ: number,
  faceValues: DieFaceValues,
  palette: DiePalette,
  noisePattern: CanvasPattern | null,
  bobOffset = 0
) {
  const theme = DIE_THEMES[palette];
  const halfScale = size * 0.43;
  const keyLightDir = normalizeVec3([-0.45, -0.68, 0.58]);

  const rawVerts: Vec3[] = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, -1, 1],
    [-1, -1, 1],
    [-1, 1, -1],
    [1, 1, -1],
    [1, 1, 1],
    [-1, 1, 1],
  ];

  const rotVerts = rawVerts.map((v) => rotate3D(v, rotX, rotY, rotZ));
  const projVerts = rotVerts.map((v) => project3D(v, halfScale));

  type FaceDef = {
    name: keyof DieFaceValues;
    indices: [number, number, number, number];
    normal: Vec3;
    uAxis: Vec3;
    vAxis: Vec3;
    value: number;
  };

  const faces: FaceDef[] = [
    {
      name: "top",
      indices: [0, 1, 2, 3],
      normal: [0, -1, 0],
      uAxis: [1, 0, 0],
      vAxis: [0, 0, 1],
      value: faceValues.top,
    },
    {
      name: "bottom",
      indices: [7, 6, 5, 4],
      normal: [0, 1, 0],
      uAxis: [1, 0, 0],
      vAxis: [0, 0, -1],
      value: faceValues.bottom,
    },
    {
      name: "front",
      indices: [3, 2, 6, 7],
      normal: [0, 0, 1],
      uAxis: [1, 0, 0],
      vAxis: [0, 1, 0],
      value: faceValues.front,
    },
    {
      name: "back",
      indices: [1, 0, 4, 5],
      normal: [0, 0, -1],
      uAxis: [-1, 0, 0],
      vAxis: [0, 1, 0],
      value: faceValues.back,
    },
    {
      name: "right",
      indices: [2, 1, 5, 6],
      normal: [1, 0, 0],
      uAxis: [0, 0, -1],
      vAxis: [0, 1, 0],
      value: faceValues.right,
    },
    {
      name: "left",
      indices: [0, 3, 7, 4],
      normal: [-1, 0, 0],
      uAxis: [0, 0, 1],
      vAxis: [0, 1, 0],
      value: faceValues.left,
    },
  ];

  const visibleFaces = faces
    .map((f) => {
      const nRot = normalizeVec3(rotate3D(f.normal, rotX, rotY, rotZ));
      const centerZ =
        f.indices.reduce((acc, idx) => acc + rotVerts[idx][2], 0) / 4;
      const ndotl = dotVec3(nRot, keyLightDir);
      // Remap halus dari [-1..1] ke [0..1] agar sisi belakang/bawah tetap terbaca lembut
      const lightFactor = Math.pow(Math.max(0, (ndotl + 0.55) / 1.55), 0.85);
      return { ...f, nRot, centerZ, lightFactor };
    })
    .filter((f) => f.nRot[2] > 0.04)
    .sort((a, b) => a.centerZ - b.centerZ);

  ctx.save();
  ctx.translate(x, y);

  // 1. Soft ground shadow yang mengikuti jarak melayang dadu secara halus
  const liftRatio = Math.max(0, Math.min(1, 0.5 - bobOffset / (size * 0.4)));
  const shadowScale = 0.84 + liftRatio * 0.22;
  const shadowAlpha = 0.11 + liftRatio * 0.07;

  ctx.save();
  ctx.globalAlpha = shadowAlpha;
  ctx.fillStyle = `rgb(${theme.shadowRgb})`;
  ctx.filter = `blur(${Math.max(7, Math.round(size * 0.25))}px)`;
  ctx.beginPath();
  ctx.ellipse(
    0,
    size * 0.58 - bobOffset * 0.25,
    size * 0.42 * shadowScale,
    size * 0.12 * shadowScale,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.restore();

  // 2. Bevel & diffuse shading per sisi (transisi halus tanpa garis potong)
  const bevelWidth = size * 0.24;

  for (const face of visibleFaces) {
    const pts = face.indices.map((i) => projVerts[i]);
    const minX = Math.min(...pts.map((p) => p.x));
    const maxX = Math.max(...pts.map((p) => p.x));
    const minY = Math.min(...pts.map((p) => p.y));
    const maxY = Math.max(...pts.map((p) => p.y));

    const toneLight = mixRgb(theme.baseRgb, theme.highlightRgb, face.lightFactor);
    const toneDark = mixRgb(theme.deepRgb, theme.baseRgb, face.lightFactor * 0.85);
    const faceAlpha = Math.max(0.75, Math.min(0.99, 0.78 + face.nRot[2] * 0.21));

    const grad = ctx.createLinearGradient(minX, minY, maxX, maxY);
    grad.addColorStop(0, rgba(toneLight, faceAlpha));
    grad.addColorStop(1, rgba(toneDark, faceAlpha));

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.closePath();

    // Bevel tumpul menyatu dengan warna sisi itu sendiri
    ctx.strokeStyle = grad;
    ctx.lineWidth = bevelWidth;
    ctx.stroke();

    ctx.fillStyle = grad;
    ctx.fill();

    // Ambient occlusion lembut di sisi yang menjauh dari cahaya utama
    const shadeOverlay = ctx.createLinearGradient(minX, minY, maxX, maxY);
    shadeOverlay.addColorStop(0, `rgba(255, 255, 255, ${(face.lightFactor * 0.1).toFixed(3)})`);
    shadeOverlay.addColorStop(1, `rgba(0, 0, 0, ${((1 - face.lightFactor) * 0.18).toFixed(3)})`);

    ctx.save();
    ctx.clip();
    ctx.fillStyle = shadeOverlay;
    ctx.fillRect(
      minX - bevelWidth,
      minY - bevelWidth,
      maxX - minX + bevelWidth * 2,
      maxY - minY + bevelWidth * 2
    );

    if (noisePattern) {
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = noisePattern;
      ctx.fillRect(
        minX - bevelWidth,
        minY - bevelWidth,
        maxX - minX + bevelWidth * 2,
        maxY - minY + bevelWidth * 2
      );
    }
    ctx.restore();

    // 3. Pips terproyeksi 3D
    const layout = getPipLayout(face.value);
    const foreshorten = Math.max(0.38, face.nRot[2]);
    const pipRadius = size * 0.068;

    for (const [pu, pv] of layout) {
      const pos3D: Vec3 = [
        face.normal[0] + face.uAxis[0] * pu + face.vAxis[0] * pv,
        face.normal[1] + face.uAxis[1] * pu + face.vAxis[1] * pv,
        face.normal[2] + face.uAxis[2] * pu + face.vAxis[2] * pv,
      ];
      const rotPos = rotate3D(pos3D, rotX, rotY, rotZ);
      const p2d = project3D(rotPos, halfScale);
      const tiltAngle = Math.atan2(face.nRot[1], face.nRot[0]) + Math.PI / 2;

      ctx.save();
      ctx.translate(p2d.x, p2d.y);
      ctx.rotate(tiltAngle);
      ctx.scale(1, foreshorten);

      ctx.fillStyle = theme.pipRecess;
      ctx.beginPath();
      ctx.arc(0, 0, pipRadius * 1.14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.pipFill;
      ctx.beginPath();
      ctx.arc(0, 0, pipRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  // 4. Wash cahaya global sangat lembut (tanpa hotspot keras)
  const globalWash = ctx.createRadialGradient(
    -size * 0.25,
    -size * 0.28,
    size * 0.08,
    0,
    0,
    size * 0.85
  );
  globalWash.addColorStop(0, "rgba(255, 255, 255, 0.09)");
  globalWash.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.save();
  ctx.fillStyle = globalWash;
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.65, size * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawFloatingTiles(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  idleTime: number,
  introElapsed: number,
  noisePattern: CanvasPattern | null
) {
  ctx.clearRect(0, 0, width, height);

  const isMobile = width < 640;
  const isTablet = width >= 640 && width < 1024;
  const cx = width * 0.5;
  const cy =
    height * (isMobile ? 0.58 : isTablet ? 0.49 : 0.56) - (isMobile ? 8 : 6);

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
      spec.baseRot +
      (1 - intro) * -Math.sign(spec.offsetX) * 0.45 +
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
      spec.backColor,
      noisePattern
    );
    ctx.restore();
  }

  // 2 Dadu 3D Kubus Tumpul (diturunkan agar tidak menutupi inti kartu mahjong)
  const dieSize = baseW * 0.62;
  const dieSpecs: {
    dx: number;
    dy: number;
    rotX: number;
    rotY: number;
    rotZ: number;
    phase: number;
    palette: DiePalette;
    faces: DieFaceValues;
  }[] = [
      {
        dx: -dieSize * 0.96,
        dy: baseH * 0.68,
        rotX: 0.62,
        rotY: -0.58,
        rotZ: -0.18,
        phase: 0.4,
        palette: "crimson",
        faces: { top: 6, front: 5, right: 3, bottom: 1, left: 4, back: 2 },
      },
      {
        dx: dieSize * 0.96,
        dy: baseH * 0.78,
        rotX: 0.54,
        rotY: 0.64,
        rotZ: 0.22,
        phase: 2.1,
        palette: "sapphire",
        faces: { top: 1, front: 3, right: 2, bottom: 6, left: 4, back: 5 },
      },
    ];

  const dieRaw = Math.max(0, Math.min(1, introElapsed / 1.05));
  const dieIntro = easeOutCubic(dieRaw);

  for (const d of dieSpecs) {
    const bobY = Math.sin(idleTime * 1.2 + d.phase) * (dieSize * 0.13) * dieIntro;
    const driftX = Math.cos(idleTime * 0.9 + d.phase) * (dieSize * 0.08) * dieIntro;
    const oscX = Math.sin(idleTime * 0.95 + d.phase) * 0.08 * dieIntro;
    const oscY = Math.cos(idleTime * 0.8 + d.phase) * 0.09 * dieIntro;
    const oscZ = Math.sin(idleTime * 1.0 + d.phase) * 0.07 * dieIntro;
    const dieScale = 0.25 + 0.75 * dieIntro;

    ctx.save();
    ctx.globalAlpha = Math.min(1, dieIntro * 1.25);
    draw3DRoundedCubeDie(
      ctx,
      cx + d.dx * dieIntro + driftX,
      cy + d.dy * dieIntro + bobY,
      dieSize * dieScale,
      d.rotX + oscX + (1 - dieIntro) * 0.5,
      d.rotY + oscY + progress * 0.85,
      d.rotZ + oscZ,
      d.faces,
      d.palette,
      noisePattern,
      bobY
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

  const [paused] = useState(false);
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
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const noisePattern = createMatteNoisePattern(ctx);

    let width = 0;
    let height = 0;
    let rafId = 0;
    let idleTime = 0;
    let inView = true;
    const mountStart = performance.now();

    const resize = () => {
      const maxDpr = window.innerWidth < 640 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    };

    resize();
    window.addEventListener("resize", resize);

    const tick = () => {
      if (!inView) {
        rafId = 0;
        return;
      }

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
        introElapsed,
        noisePattern
      );
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && rafId === 0) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120px" }
    );
    observer.observe(section);

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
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
            className="h-full w-full bg-[#1C1B19]"
          />
        </div>
      </motion.div>
    </section>
  );
}
