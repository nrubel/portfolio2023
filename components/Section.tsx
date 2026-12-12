"use client";

import { motion, useReducedMotion } from "motion/react";
import { Fragment } from "react";
import Decode from "./Decode";

/** Renders "plain *emphasised*" copy: the starred part becomes an italic gradient serif <em>. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*(.+?)\*/g).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

type Props = {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
};

/** Section shell: mono eyebrow + large serif heading on the left, short lead on the right. */
export default function Section({ id, index, eyebrow, title, lead, children }: Props) {
  return (
    <section id={id} className="sec">
      <div className="wrap">
        <Reveal className="head">
          <div>
            <p className="mono eyebrow">
              <span className="idx">[{index}]</span> <Decode text={eyebrow} />
            </p>
            <h2>
              <Rich text={title} />
            </h2>
          </div>
          {lead && <p className="lead">{lead}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </Tag>
  );
}
