"use client";

import { motion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { Job } from "@/data/resume";
import { Reveal } from "./Section";

/** Track record: a hairline spine that fills with the accent gradient as you scroll. */
export default function Timeline({ jobs }: { jobs: Job[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <div ref={ref} className="tl">
      <div className="spine" aria-hidden>
        <motion.div className="spine-fill" style={{ scaleY }} />
      </div>
      <ol>
        {jobs.map((job, i) => {
          const now = /present/i.test(job.period) && i === 0;
          return (
            <Reveal as="li" key={job.company + job.period} className={`ev${now ? " now" : ""}`}>
              <span className="node" aria-hidden />
              <div className="ev-when">
                <time className="mono">{job.period}</time>
                {now && <span className="badge mono">Now</span>}
              </div>
              <article className="ev-body brk">
                <h3>{job.role}</h3>
                <p className="company">
                  {job.url ? (
                    <a href={job.url} target="_blank" rel="noreferrer">{job.company} ↗</a>
                  ) : (
                    job.company
                  )}
                </p>
                <p className="ev-summary">{job.summary}</p>
                <ul className="highlights">
                  {job.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                {(job.stack.length > 0 || job.links) && (
                  <footer className="ev-foot">
                    {job.stack.length > 0 && (
                      <ul className="tags">
                        {job.stack.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    )}
                    {job.links && (
                      <p className="ev-links">
                        {job.links.map((l) => (
                          <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="arrow">
                            {l.label} <span aria-hidden>↗</span>
                          </a>
                        ))}
                      </p>
                    )}
                  </footer>
                )}
              </article>
            </Reveal>
          );
        })}
      </ol>
    </div>
  );
}
