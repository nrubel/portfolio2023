"use client";

import { useEffect, useRef } from "react";

type Star = { x: number; y: number; z: number; r: number; tw: number };

/** Fixed background: soft drifting colour fields plus a sparse canvas of faint, slowly twinkling stars. */
export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0;
    let stars: Star[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.round((w * h) / 9000) }, () => {
        const z = Math.random();
        return { x: Math.random() * w, y: Math.random() * h * 2, z, r: 0.25 + z * 0.9, tw: Math.random() * Math.PI * 2 };
      });
    };

    const draw = (t: number) => {
      const scroll = window.scrollY;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#dfe8ff";
      for (const s of stars) {
        const y = (((s.y - scroll * (0.05 + s.z * 0.15)) % (h * 2)) + h * 2) % (h * 2);
        if (y > h) continue;
        const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(t / 1400 + s.tw);
        ctx.globalAlpha = (0.15 + s.z * 0.55) * tw;
        ctx.beginPath();
        ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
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
    </div>
  );
}
