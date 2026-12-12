"use client";

import { useEffect, useRef } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]{}=+*";

/**
 * Text that "decodes" from random glyphs into place, like a terminal readout.
 * Without `active` it plays once when scrolled into view; with `active` it replays each time it turns true.
 */
export default function Decode({ text, active, className }: { text: string; active?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const dur = Math.min(1000, 350 + text.length * 40);
      const tick = (now: number) => {
        const p = (now - start) / dur;
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          out += ch === " " || i / text.length < p * 1.3 - 0.3 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        el.textContent = out;
        if (p < 1) raf = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      raf = requestAnimationFrame(tick);
    };

    let io: IntersectionObserver | undefined;
    if (active === undefined) {
      io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            run();
            io?.disconnect();
          }
        },
        { rootMargin: "-40px" },
      );
      io.observe(el);
    } else if (active) run();

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      el.textContent = text;
    };
  }, [text, active]);

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden>
        {text}
      </span>
    </span>
  );
}
