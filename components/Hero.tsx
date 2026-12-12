"use client";

import { motion, useScroll, useTransform, useReducedMotion } from "motion/react";
import { useRef } from "react";
import { profile } from "@/data/resume";

/** Full-screen intro: an orbiting "system" behind a large serif name. */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const k = reduce ? 0 : 1;

  const orbitScale = useTransform(scrollYProgress, [0, 1], [1, 1 + 0.35 * k]);
  const orbitY = useTransform(scrollYProgress, [0, 1], ["0%", `${18 * k}%`]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", `${40 * k}%`]);
  const fade = useTransform(scrollYProgress, [0, 0.65], [1, 0]);

  const parts = profile.name.split(" ");
  const last = parts.pop();

  return (
    <header ref={ref} className="hero" id="top">
      <motion.div className="orbit" style={{ scale: orbitScale, y: orbitY, opacity: fade }} aria-hidden>
        <div className="core" />
        <div className="ring r1"><i /></div>
        <div className="ring r2"><i /><i className="b" /></div>
        <div className="ring r3"><i /></div>
        <div className="comet" />
      </motion.div>
      <div className="vign" aria-hidden />

      <motion.div className="hero-content" style={{ y: textY, opacity: fade }}>
        <p className="mono pill">
          <span className="dot" /> {profile.location}<span className="role"> · {profile.title}</span>
        </p>
        <h1>
          {parts.join(" ")} <em>{last}</em>
        </h1>
        <p className="tag">{profile.tagline}</p>
        <p className="intro">{profile.intro}</p>
        <div className="ctas">
          <a href="#experience" className="btn primary">See my work <span aria-hidden>→</span></a>
          <a href="#contact" className="btn">Contact</a>
        </div>
      </motion.div>

      <a href="#about" className="scroll-cue mono" aria-label="Scroll to about">
        <span>Scroll to explore</span>
        <i />
      </a>
    </header>
  );
}
