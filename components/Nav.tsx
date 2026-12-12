"use client";

import { motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { profile, navItems } from "@/data/resume";
import SoundToggle from "./SoundToggle";


/** Fixed top bar, scroll progress line, and a full-screen numbered section index. */
export default function Nav() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("top");

  // Active section = the last one whose top has passed the middle of the screen.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let id: string = navItems[0][0];
      for (const [key] of navItems) {
        const el = document.getElementById(key);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) id = key;
      }
      setActive(id);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = navItems.findIndex(([id]) => id === active);

  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <nav className="nav">
        <a href="#top" className="brand" aria-label="Back to top">
          {profile.shortName}
          <em>.</em>
        </a>
        <span className="mono nav-now" aria-hidden>
          {String(Math.max(current, 0)).padStart(2, "0")} {navItems[Math.max(current, 0)][1]}
        </span>
        <div className="nav-actions">
          <button className="btn small ghost" onClick={() => window.print()}>Save PDF</button>
          <SoundToggle />
          <button className="btn small" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="index-menu">
            <span className="burger" aria-hidden /> Menu
          </button>
        </div>
        <motion.div className="progress" style={{ scaleX }} />
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="index-menu"
            className="index"
            role="dialog"
            aria-modal="true"
            aria-label="Sections"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <button className="btn small index-close" onClick={() => setOpen(false)} autoFocus>
              Close ✕
            </button>
            <ol>
              {navItems.map(([id, label], i) => (
                <motion.li
                  key={id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.04, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <a href={`#${id}`} onClick={() => setOpen(false)} className={id === active ? "on" : undefined}>
                    <span className="mono">{String(i).padStart(2, "0")}</span>
                    {label}
                  </a>
                </motion.li>
              ))}
            </ol>
            <p className="mono index-foot">
              {profile.location} · <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
