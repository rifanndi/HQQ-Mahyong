"use client";

import { useEffect, useRef, useState } from "react";

const TAIL_COUNT = 16;

type Point = {
  x: number;
  y: number;
};

export default function DragonCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateEnabled = () => {
      const active = finePointer.matches && !reducedMotion.matches;
      setEnabled(active);
      document.documentElement.classList.toggle("dragon-cursor-active", active);
    };

    updateEnabled();
    finePointer.addEventListener("change", updateEnabled);
    reducedMotion.addEventListener("change", updateEnabled);

    return () => {
      finePointer.removeEventListener("change", updateEnabled);
      reducedMotion.removeEventListener("change", updateEnabled);
      document.documentElement.classList.remove("dragon-cursor-active");
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const headEl = headRef.current;
    if (!canvas || !headEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let visible = false;
    let pressed = false;
    let rafId = 0;
    let time = 0;

    const target: Point = { x: width * 0.5, y: height * 0.5 };
    const headPos: Point = { x: target.x, y: target.y };
    const trail: Point[] = Array.from({ length: TAIL_COUNT }, () => ({
      x: target.x,
      y: target.y + 32,
    }));

    let prevHeadX = target.x;
    let currentTilt = 0;
    let currentScale = 1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = e.clientX;
      target.y = e.clientY;
      if (!visible) {
        visible = true;
        headPos.x = target.x;
        headPos.y = target.y;
        const h = headEl.offsetHeight || 54;
        for (const p of trail) {
          p.x = headPos.x;
          p.y = headPos.y + h * 0.45;
        }
        prevHeadX = target.x;
        headEl.style.opacity = "1";
      }
    };

    const onPointerLeave = () => {
      visible = false;
      headEl.style.opacity = "0";
    };

    const onPointerDown = () => {
      pressed = true;
    };

    const onPointerUp = () => {
      pressed = false;
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });

    const tick = () => {
      time += 0.08;
      ctx.clearRect(0, 0, width, height);

      if (visible) {
        // Head follows cursor smoothly
        headPos.x += (target.x - headPos.x) * 0.36;
        headPos.y += (target.y - headPos.y) * 0.36;

        // Smooth tilt & click bounce on the HQQ Barongsai head
        const vx = headPos.x - prevHeadX;
        prevHeadX = headPos.x;
        const targetTilt = Math.max(-18, Math.min(18, vx * 1.15));
        currentTilt += (targetTilt - currentTilt) * 0.2;

        const targetScale = pressed ? 0.88 : 1;
        currentScale += (targetScale - currentScale) * 0.25;

        const headW = headEl.offsetWidth || 44;
        const headH = headEl.offsetHeight || 54;
        const drawX = headPos.x - headW * 0.5;
        const drawY = headPos.y - headH * 0.32;

        headEl.style.transform = `translate3d(${drawX}px, ${drawY}px, 0) rotate(${currentTilt.toFixed(
          2
        )}deg) scale(${currentScale.toFixed(3)})`;

        // Tuck tail origin dead-center behind the Barongsai cursor using its actual rect
        const rect = headEl.getBoundingClientRect();
        const centerX = rect.left + rect.width * 0.5;
        const centerY = rect.top + rect.height * 0.48;
        trail[0].x = centerX;
        trail[0].y = centerY;

        // Tight distance-constrained spine so the tail stays 100% anchored behind center
        const SEG_LEN = 5;
        for (let i = 1; i < TAIL_COUNT; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          curr.x += (prev.x - curr.x) * 0.45;
          curr.y += (prev.y - curr.y) * 0.45;
          const dx = curr.x - prev.x;
          const dy = curr.y - prev.y;
          const dist = Math.hypot(dx, dy);
          if (dist > SEG_LEN) {
            const scale = SEG_LEN / dist;
            curr.x = prev.x + dx * scale;
            curr.y = prev.y + dy * scale;
          }
        }

        // Compute smooth undulating dragon-tail points (0 wave near origin so base stays hidden)
        const wavePts: Point[] = trail.map((pt, i) => {
          if (i <= 2) return pt;
          const prev = trail[i - 1];
          const dx = prev.x - pt.x;
          const dy = prev.y - pt.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.2) return pt;
          const nx = -dy / dist;
          const ny = dx / dist;
          const amp = Math.min(dist * 0.4, 4.5) * ((i - 2) / (TAIL_COUNT - 2));
          const wave = Math.sin(time * 2.1 - i * 0.55) * amp;
          return { x: pt.x + nx * wave, y: pt.y + ny * wave };
        });

        // Draw continuous smooth tapered dragon ribbon emerging from behind the cursor center
        for (let i = 0; i < wavePts.length - 1; i++) {
          const p0 = wavePts[i];
          const p1 = wavePts[i + 1];
          const startX = i === 0 ? p0.x : (wavePts[i - 1].x + p0.x) * 0.5;
          const startY = i === 0 ? p0.y : (wavePts[i - 1].y + p0.y) * 0.5;
          const endX = i === wavePts.length - 2 ? p1.x : (p0.x + p1.x) * 0.5;
          const endY = i === wavePts.length - 2 ? p1.y : (p0.y + p1.y) * 0.5;

          const progress = i / (wavePts.length - 1);
          const alpha = (1 - progress) * 0.9;
          const segWidth = Math.max(1.5, (1 - progress) * 9);

          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          // Outer warm gold rim matching the banner border
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(p0.x, p0.y, endX, endY);
          ctx.strokeStyle = `rgba(245, 183, 39, ${alpha * 0.7})`;
          ctx.lineWidth = segWidth + 2;
          ctx.stroke();

          // Crimson dragon ribbon body matching the banner red
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(p0.x, p0.y, endX, endY);
          ctx.strokeStyle = `rgba(217, 43, 43, ${alpha})`;
          ctx.lineWidth = segWidth;
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998] h-full w-full"
      />
      <div
        ref={headRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none fixed left-0 top-0 z-[9999] origin-center will-change-transform transition-opacity duration-150"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hqq-lion-cursor.png"
          alt=""
          draggable={false}
          className="h-auto w-11 select-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.22)]"
        />
      </div>
    </>
  );
}
