"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

type TileParticle = {
  x: number;
  y: number;
  depth: number; // 0.35 (far), 0.65 (mid), 1.0 (near)
  w: number;
  h: number;
  speedY: number;
  driftX: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
  glyph: string;
};

const TILE_GLYPHS = ["東", "南", "西", "北", "中", "發", "白"];

export default function FallingTilesLayer({ paused }: { paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = useReducedMotion();
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // 14 subtle tiles distributed across 3 parallax depth planes, biased toward side margins
    const count = 14;
    const tiles: TileParticle[] = Array.from({ length: count }, (_, i) => {
      const depth = i % 3 === 0 ? 0.42 : i % 3 === 1 ? 0.68 : 0.95;
      const sideBias = i % 2 === 0 ? Math.random() * 0.28 : 0.72 + Math.random() * 0.28;
      return {
        x: sideBias * width,
        y: Math.random() * height,
        depth,
        w: 16 * depth + 6,
        h: 22 * depth + 8,
        speedY: (0.18 + Math.random() * 0.22) * depth,
        driftX: (Math.random() - 0.5) * 0.12 * depth,
        rot: (Math.random() - 0.5) * 0.5,
        rotSpeed: (Math.random() - 0.5) * 0.003 * depth,
        alpha: 0.08 + depth * 0.11,
        glyph: TILE_GLYPHS[i % TILE_GLYPHS.length],
      };
    });

    const drawTile = (t: TileParticle) => {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.rot);
      ctx.globalAlpha = t.alpha;

      // Subtle 3D extruded back (walnut / graphite)
      ctx.fillStyle = "#2A231D";
      ctx.fillRect(-t.w / 2 + 2 * t.depth, -t.h / 2 + 2 * t.depth, t.w, t.h);

      // Front face (charcoal obsidian)
      ctx.fillStyle = "#141312";
      ctx.strokeStyle = "rgba(201, 160, 92, 0.35)";
      ctx.lineWidth = 0.8;
      ctx.fillRect(-t.w / 2, -t.h / 2, t.w, t.h);
      ctx.strokeRect(-t.w / 2, -t.h / 2, t.w, t.h);

      // Subtle engraved glyph
      ctx.fillStyle = "rgba(237, 232, 224, 0.5)";
      ctx.font = `${Math.round(t.w * 0.56)}px Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(t.glyph, 0, 1);

      ctx.restore();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const t of tiles) {
        if (!pausedRef.current) {
          t.y += t.speedY;
          t.x += t.driftX;
          t.rot += t.rotSpeed;
          if (t.y - t.h > height) {
            t.y = -t.h;
            const leftSide = Math.random() < 0.5;
            t.x = leftSide
              ? Math.random() * width * 0.28
              : width * (0.72 + Math.random() * 0.28);
          }
        }
        drawTile(t);
      }
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    />
  );
}
