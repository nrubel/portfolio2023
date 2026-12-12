"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#dfe8ff", "#dfe8ff", "#dfe8ff", "#62e6ea", "#9a86ff", "#ff86cc", "#ffcf8a"];

type Star = { x: number; y: number; z: number; c: string; p: number };

/**
 * Fixed background: a 3D starfield you drift through. Scrolling pushes the camera forward
 * (or back when scrolling up) and fast scrolls stretch the stars into warp streaks.
 */
export default function Cosmos() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0, last = performance.now(), lastY = window.scrollY, vel = 0;
    let stars: Star[] = [];

    const spawn = (z = Math.random()): Star => ({
      x: (Math.random() * 2 - 1) * 1.4,
      y: (Math.random() * 2 - 1) * 1.4,
      z: 0.04 + z * 0.96,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      p: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.min(900, Math.round((w * h) / 2600)) }, () => spawn());
    };

    const draw = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const y = window.scrollY;
      const v = (y - lastY) / Math.max(dt, 1);
      lastY = y;
      vel += (v - vel) * 0.08;

      const speed = reduce ? 0 : 0.000022 + Math.max(-0.0014, Math.min(0.0014, vel * 0.00012));
      const warp = Math.min(1, Math.abs(speed) / 0.0012);
      const f = Math.max(w, h) * 0.42;
      const cx = w / 2, cy = h / 2;

      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.z -= speed * dt;
        if (s.z < 0.04) Object.assign(s, spawn(1));
        else if (s.z > 1) Object.assign(s, spawn(0));

        const sx = cx + (s.x / s.z) * f;
        const sy = cy + (s.y / s.z) * f;
        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;
        const near = 1 - s.z;
        const tw = reduce ? 1 : 0.6 + 0.4 * Math.sin(now / 900 + s.p);
        ctx.globalAlpha = Math.min(1, (0.12 + near * near * 0.9) * tw);
        const size = 0.3 + near * 1.6;

        if (warp > 0.12) {
          const tz = Math.min(1, Math.max(0.04, s.z + speed * dt * 6));
          ctx.strokeStyle = s.c;
          ctx.lineWidth = size;
          ctx.beginPath();
          ctx.moveTo(cx + (s.x / tz) * f, cy + (s.y / tz) * f);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          ctx.fillStyle = s.c;
          ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="bg" aria-hidden>
      <span className="blob b1" />
      <span className="blob b2" />
      <span className="blob b3" />
      <canvas ref={ref} className="stars" />
      <div className="grain" />
      <div className="scan" />
    </div>
  );
}
