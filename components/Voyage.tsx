"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { profile, skills, sections, voyage } from "@/data/resume";
import { buildShape, type Shape, type ShapeName } from "@/lib/shapes";
import { audio } from "@/lib/sound";
import { Rich } from "./Section";
import Decode from "./Decode";

const C = { cyan: "#62e6ea", iris: "#9a86ff", rose: "#ff86cc", gold: "#ffcf8a" };
const WHITE = "#f4f6ff";

type Chapter = { label: string; shape: ShapeName; a: string; b: string; tags?: readonly string[] };

const SKILL_LOOK: Record<string, [ShapeName, string, string]> = {
  Languages: ["braces", C.gold, C.rose],
  Frontend: ["code", C.cyan, C.iris],
  Mobile: ["phone", C.rose, C.iris],
  Backend: ["network", C.iris, C.cyan],
  "AI-assisted": ["spark", C.cyan, C.rose],
};
const FALLBACK: ShapeName[] = ["braces", "code", "phone", "network", "spark"];

const chapters: Chapter[] = [
  { label: "Intro", shape: "planet", a: C.iris, b: C.cyan },
  { label: "About", shape: "years", a: C.cyan, b: C.iris },
  ...skills.map((g, i): Chapter => {
    const [shape, a, b] = SKILL_LOOK[g.group] ?? [FALLBACK[i % FALLBACK.length], C.cyan, C.iris];
    return { label: g.group, shape, a, b, tags: g.items };
  }),
  { label: "Travel-tech", shape: "plane", a: C.gold, b: C.rose },
];
const N = chapters.length;
const SKILL0 = 2;
const MAX_LABELS = 8;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const pad = (n: number) => String(n).padStart(2, "0");

/** Glowing dot sprite per colour, drawn once and reused for every particle. */
const sprites = new Map<string, HTMLCanvasElement>();
function sprite(hex: string) {
  let s = sprites.get(hex);
  if (s) return s;
  s = document.createElement("canvas");
  s.width = s.height = 32;
  const g = s.getContext("2d")!;
  const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.16, hex);
  grad.addColorStop(0.4, hex + "40");
  grad.addColorStop(1, hex + "00");
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 32);
  sprites.set(hex, s);
  return s;
}

/**
 * The intro: a sticky full-screen stage that scroll plays like a film. A field of glowing particles
 * morphs from chapter to chapter (planet → "10+" → one shape per skill group → plane), with a HUD panel,
 * floating skill labels, a chapter rail and a live local clock.
 */
export default function Voyage() {
  const secRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLElement>(null);
  const clockRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sec = secRef.current!;
    const stage = stageRef.current!;
    const can = canRef.current!;
    const ctx = can.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fades = [...stage.querySelectorAll<HTMLElement>("[data-ch]")];
    const cue = stage.querySelector<HTMLElement>(".v-cue");
    const labelEls = [...labelsRef.current!.children] as HTMLElement[];

    let w = 0, h = 0, raf = 0, count = 0, alive = true, visible = true, current = 0, mobile = false;
    let shapes: Shape[] | null = null;
    let dir = new Float32Array(0), delay = dir, size = dir, phase = dir, ox = dir, oy = dir, px = dir, py = dir;
    let slot = new Uint8Array(0);
    let anchors: number[][] = [];
    const mouse = { x: -1e4, y: -1e4 };

    const build = async () => {
      count = mobile ? 950 : 1800;
      try {
        await document.fonts?.ready;
      } catch {}
      if (!alive) return;
      shapes = chapters.map((c) => buildShape(c.shape, count, { years: profile.stats[0]?.value }));
      // Pin each skill label to the shape's outermost particle in an evenly spaced direction.
      anchors = chapters.map((c, ci) => {
        const pts = shapes![ci].pts;
        const n = c.tags?.length ?? 0;
        const picked: number[] = [];
        for (let q = 0; q < n; q++) {
          const th = -Math.PI * 0.75 + ((q + 0.5) / n) * Math.PI * 2;
          const ux = Math.cos(th), uy = Math.sin(th);
          let best = 0, bestD = -Infinity;
          for (let i = 0; i < count; i++) {
            const x = pts[i * 3], y = pts[i * 3 + 1], z = pts[i * 3 + 2];
            // Keep anchors apart in 3D so rotating shapes don't stack two labels.
            if (picked.some((p) => (pts[p * 3] - x) ** 2 + (pts[p * 3 + 1] - y) ** 2 + (pts[p * 3 + 2] - z) ** 2 < 0.2)) continue;
            const d = x * ux + y * uy;
            if (d > bestD) (bestD = d), (best = i);
          }
          picked.push(best);
        }
        return picked;
      });
      dir = new Float32Array(count * 3);
      delay = new Float32Array(count);
      size = new Float32Array(count);
      phase = new Float32Array(count);
      ox = new Float32Array(count);
      oy = new Float32Array(count);
      px = new Float32Array(count);
      py = new Float32Array(count);
      slot = new Uint8Array(count);
      for (let i = 0; i < count; i++) {
        const u = Math.random() * Math.PI * 2, v = Math.acos(Math.random() * 2 - 1);
        dir[i * 3] = Math.sin(v) * Math.cos(u);
        dir[i * 3 + 1] = Math.sin(v) * Math.sin(u);
        dir[i * 3 + 2] = Math.cos(v);
        delay[i] = Math.random();
        size[i] = Math.random() ** 2.2;
        phase[i] = Math.random() * Math.PI * 2;
        const r = Math.random();
        slot[i] = r < 0.62 ? 0 : r < 0.84 ? 1 : 2;
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = stage.clientWidth;
      h = stage.clientHeight;
      can.width = w * dpr;
      can.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const m = w < 900;
      if (m !== mobile || !shapes) {
        mobile = m;
        shapes = null;
        void build();
      }
    };

    /** Where the shape sits on screen for chapter k: centre x/y and scale in px. */
    const layout = (k: number) => {
      if (k === 0) return { x: w * 0.5, y: h * (mobile ? 0.36 : 0.42), s: Math.min(w, h) * (mobile ? 0.34 : 0.3) };
      if (mobile) return { x: w * 0.5, y: h * 0.27, s: Math.min(w * 0.42, h * 0.17) };
      return { x: w * 0.34, y: h * 0.5, s: Math.min(w * 0.24, h * 0.34) };
    };

    const rot = (sh: Shape, t: number) => {
      const a = sh.spin ? t * sh.spin : Math.sin(t * 0.00035) * sh.sway;
      return [Math.cos(a), Math.sin(a), Math.cos(sh.tilt), Math.sin(sh.tilt)];
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const t = reduce ? 0 : now;
      const f = clamp(-sec.getBoundingClientRect().top / h, 0, N - 1);
      const k = Math.round(f);
      if (k !== current) {
        current = k;
        setActive(k);
        audio.chapter(k);
        const tags = chapters[k].tags ?? [];
        labelEls.forEach((el, q) => (el.textContent = tags[q] ?? ""));
      }

      // Panels cross-fade around each chapter's scroll position.
      let labelVis = 0;
      for (const el of fades) {
        const i = Number(el.dataset.ch);
        const d = Math.abs(f - i);
        const v = i === 0 ? 1 - smooth(0.08, 0.45, f) : 1 - smooth(0.2, 0.48, d);
        el.style.opacity = v.toFixed(3);
        el.style.setProperty("--v", v.toFixed(3));
        el.style.visibility = v < 0.02 ? "hidden" : "visible";
        if (i === k) labelVis = v;
      }
      if (meterRef.current) meterRef.current.style.transform = `scaleX(${(f / (N - 1)).toFixed(4)})`;
      if (cue) cue.style.opacity = String(1 - smooth(0.02, 0.18, f));

      ctx.clearRect(0, 0, w, h);
      if (!shapes) return;

      const a = Math.min(Math.floor(f), N - 2);
      const m = smooth(0.15, 0.85, f - a);
      const A = shapes[a], B = shapes[a + 1];
      const LA = layout(a), LB = layout(a + 1);
      const cx = lerp(LA.x, LB.x, m), cy = lerp(LA.y, LB.y, m), S = lerp(LA.s, LB.s, m);
      const [ca, sa, cta, sta] = rot(A, t);
      const [cb, sb, ctb, stb] = rot(B, t);
      const ap = A.pts, bp = B.pts;
      const colA = [sprite(chapters[a].a), sprite(chapters[a].b), sprite(WHITE)];
      const colB = [sprite(chapters[a + 1].a), sprite(chapters[a + 1].b), sprite(WHITE)];
      const R = 110, R2 = R * R, base = S / 240;

      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < count; i++) {
        const j = i * 3;
        // Shape A point, rotated (Y then X tilt).
        let x0 = ap[j], y0 = ap[j + 1], z0 = ap[j + 2];
        let xr = x0 * ca + z0 * sa, zr = -x0 * sa + z0 * ca;
        const xa = xr, ya = y0 * cta - zr * sta, za = y0 * sta + zr * cta;
        x0 = bp[j]; y0 = bp[j + 1]; z0 = bp[j + 2];
        xr = x0 * cb + z0 * sb; zr = -x0 * sb + z0 * cb;
        const xb = xr, yb = y0 * ctb - zr * stb, zb = y0 * stb + zr * ctb;

        // Staggered morph with an outward burst halfway through.
        let mi = clamp(m * 1.35 - delay[i] * 0.35);
        mi = mi * mi * (3 - 2 * mi);
        const burst = reduce ? 0 : Math.sin(mi * Math.PI) * 0.5;
        const x = lerp(xa, xb, mi) + dir[j] * burst;
        const y = lerp(ya, yb, mi) + dir[j + 1] * burst;
        const z = lerp(za, zb, mi) + dir[j + 2] * burst;

        const persp = 2.6 / (2.6 + z);
        let X = cx + x * S * persp;
        let Y = cy + y * S * persp;

        // Particles shy away from the pointer.
        const dx = X - mouse.x, dy = Y - mouse.y, dd = dx * dx + dy * dy;
        let tx = 0, ty = 0;
        if (dd < R2 && dd > 0.01) {
          const d = Math.sqrt(dd), push = (1 - d / R) ** 2 * 34;
          tx = (dx / d) * push;
          ty = (dy / d) * push;
        }
        ox[i] += (tx - ox[i]) * 0.12;
        oy[i] += (ty - oy[i]) * 0.12;
        X += ox[i];
        Y += oy[i];
        px[i] = X;
        py[i] = Y;

        const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 0.0021 * (0.5 + size[i]) + phase[i]);
        ctx.globalAlpha = clamp((0.42 + burst * 0.5) * tw * clamp(1.15 - z * 0.45, 0.35, 1.3));
        const r = clamp((1.4 + size[i] * 3.2) * persp * base, 1.2, 9) * 2.4;
        ctx.drawImage((mi < 0.5 ? colA : colB)[slot[i]], X - r, Y - r, r * 2, r * 2);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      // HUD labels pinned to particles of the current skill chapter, with leader lines.
      const tags = chapters[k].tags ?? [];
      const showLabels = !mobile && tags.length > 0 && labelVis > 0.02;
      const panel = fades.find((el) => Number(el.dataset.ch) === k);
      const panelLeft = panel && showLabels ? panel.getBoundingClientRect().left - stage.getBoundingClientRect().left : w;
      labelEls.forEach((el, q) => {
        if (!showLabels || q >= tags.length) {
          el.style.opacity = "0";
          return;
        }
        const idx = anchors[k]?.[q] ?? 0;
        const X = px[idx], Y = py[idx];
        let vx = X - cx, vy = Y - cy;
        const len = Math.hypot(vx, vy) || 1;
        vx /= len;
        vy /= len;
        let lx = X + vx * 54;
        const ly = Y + vy * 40;
        let left = vx < 0;
        // Never let a label run under the chapter panel: flip it to the other side of its point.
        if (!left && lx + el.offsetWidth > panelLeft - 16) {
          left = true;
          lx = X - Math.abs(vx * 54) - 6;
        }
        el.style.opacity = labelVis.toFixed(3);
        el.style.transform = `translate(${lx.toFixed(1)}px, ${ly.toFixed(1)}px) translate(${left ? "-100%" : "0"}, -50%)`;
        ctx.strokeStyle = `rgba(200, 214, 255, ${(0.4 * labelVis).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(X, Y);
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 255, 255, ${labelVis.toFixed(3)})`;
        ctx.fillRect(X - 1.5, Y - 1.5, 3, 3);
      });
    };

    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -1e4;
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(sec);

    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: profile.timeZone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const city = profile.location.split(",")[0].toUpperCase();
    const clock = () => clockRef.current && (clockRef.current.textContent = `${city} ${fmt.format(new Date())}`);
    clock();
    const clockTimer = setInterval(clock, 1000);

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearInterval(clockTimer);
      io.disconnect();
      window.removeEventListener("resize", resize);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const jump = (k: number) => {
    const sec = secRef.current!;
    const h = stageRef.current!.clientHeight;
    window.scrollTo({ top: sec.offsetTop + k * h, behavior: "smooth" });
  };

  const parts = profile.name.split(" ");
  const last = parts.pop();
  const travel = voyage.travel;

  return (
    <section ref={secRef} className="voyage" id="top" aria-label="Introduction" style={{ "--n": N } as CSSProperties}>
      <span id="about" className="v-anchor" style={{ top: "100svh" }} aria-hidden />
      <span id="skills" className="v-anchor" style={{ top: `${SKILL0 * 100}svh` }} aria-hidden />

      <div className="stage" ref={stageRef}>
        <canvas ref={canRef} className="pcan" aria-hidden />
        <div className="vign" aria-hidden />
        <div className="v-labels mono" ref={labelsRef} aria-hidden>
          {Array.from({ length: MAX_LABELS }, (_, i) => (
            <span key={i} className="vl" />
          ))}
        </div>
        <div className="frame" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </div>

        {/* 00 · Intro */}
        <div className="v-intro" data-ch="0">
          <p className="mono pill">
            <span className="dot" /> {profile.location}
            <span className="role"> · {profile.title}</span>
          </p>
          <div className="v-title">
            <h1>
              {parts.join(" ")} <em>{last}</em>
            </h1>
            <p className="tag">{profile.tagline}</p>
            <p className="intro">{profile.intro}</p>
            <div className="ctas">
              <a href="#experience" className="btn primary">
                See my work <span aria-hidden>→</span>
              </a>
              <a href="#contact" className="btn">
                Contact
              </a>
            </div>
          </div>
        </div>

        {/* 01 · About */}
        <article className="vpanel brk" data-ch="1" style={{ "--a": chapters[1].a } as CSSProperties}>
          <p className="mono v-eye">
            <span className="idx">[01]</span> <Decode text={sections.about.eyebrow} active={active === 1} />
          </p>
          <h2>
            <Rich text={sections.about.title} />
          </h2>
          <p>{profile.summary[0]}</p>
          {profile.summary.slice(1).map((t) => (
            <p key={t} className="muted v-more">
              {t}
            </p>
          ))}
          <div className="reads">
            {profile.stats.map((s) => (
              <div key={s.label}>
                <b>{s.value}</b>
                <span className="mono">{s.label}</span>
              </div>
            ))}
          </div>
        </article>

        {/* 02 · What I do: one chapter per skill group */}
        {skills.map((g, i) => {
          const k = SKILL0 + i;
          return (
            <article key={g.group} className="vpanel brk" data-ch={k} style={{ "--a": chapters[k].a } as CSSProperties}>
              <p className="mono v-eye">
                <span className="idx">[02.{i + 1}]</span>{" "}
                <Decode text={`${sections.skills.eyebrow} · ${g.group}`} active={active === k} />
              </p>
              {i === 0 && (
                <p className="v-kicker">
                  <Rich text={sections.skills.title} />
                </p>
              )}
              <h2>{g.group}</h2>
              <p>{g.desc}</p>
              <ul className="tags">
                {g.items.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </article>
          );
        })}

        {/* Last · Travel-tech */}
        <article className="vpanel brk" data-ch={N - 1} style={{ "--a": chapters[N - 1].a } as CSSProperties}>
          <p className="mono v-eye">
            <span className="idx">[02.{skills.length + 1}]</span>{" "}
            <Decode text={travel.eyebrow} active={active === N - 1} />
          </p>
          <h2>
            <Rich text={travel.title} />
          </h2>
          <p>{travel.text}</p>
          <a href="#experience" className="arrow">
            See the track record <span aria-hidden>↓</span>
          </a>
        </article>

        <div className="hud-l mono" aria-hidden>
          <b>{pad(active)}</b>
          <span>/ {pad(N - 1)}</span>
          <span className="hud-t">{chapters[active].label}</span>
          <i className="meter">
            <i ref={meterRef} />
          </i>
        </div>
        <div className="hud-r mono" aria-hidden>
          <span>{profile.coords}</span>
          <span ref={clockRef} />
        </div>

        <ol className="ticks" aria-label="Jump to a chapter">
          {chapters.map((c, i) => (
            <li key={c.label}>
              <button type="button" className={i === active ? "on" : undefined} onClick={() => jump(i)} aria-label={c.label}>
                <span className="mono">{c.label}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="v-cue mono" aria-hidden>
          <span>Scroll to explore</span>
          <i />
        </div>
      </div>
    </section>
  );
}
