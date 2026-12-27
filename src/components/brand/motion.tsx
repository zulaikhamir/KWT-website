/**
 * KWT motion kit — small, calm, purposeful.
 *
 * One easing curve (the "silk" ease-out) and short distances. Everything
 * collapses to a plain fade (or nothing) when the visitor prefers reduced
 * motion.
 */
import { Children, useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

import { SILK } from "./easing";

// ─── Reveal ──────────────────────────────────────────────────────────────────
type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "li" | "section" | "figure" | "span" | "p";
  /** Fire when this fraction of the element is visible. */
  amount?: number;
};

/** Fades and lifts its children in once, the first time they scroll into view. */
export function Reveal({ children, className, delay = 0, y = 22, as = "div", amount = 0.25 }: RevealProps) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.8, ease: SILK, delay }}
    >
      {children}
    </MotionTag>
  );
}

/** Staggers direct children in as a group. */
export function Stagger({ children, className, gap = 0.08, as = "div" }: { children: ReactNode; className?: string; gap?: number; as?: "div" | "ul" | "ol" }) {
  const reduce = useReducedMotion();
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {Children.map(children, (child) => (
        <motion.div
          variants={{
            hidden: { opacity: 0, y: reduce ? 0 : 24 },
            show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: SILK } },
          }}
        >
          {child}
        </motion.div>
      ))}
    </MotionTag>
  );
}

// ─── Words rising out of a mask ─────────────────────────────────────────────
type Segment = string | { text: string; className?: string };

/**
 * Headline whose words rise into place one after another, each from behind
 * its own clip mask. Pass plain strings, or { text, className } to style a
 * phrase — e.g. "kwt-mark kwt-mark-draw" for the highlighter swipe, which then
 * draws in right after that phrase has risen. Screen readers get one sentence.
 */
export function RiseText({
  segments,
  className,
  delay = 0,
  as = "h1",
  id,
}: {
  segments: Segment[];
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "p";
  id?: string;
}) {
  const reduce = useReducedMotion();
  const Tag = as;
  // Each segment is a run of words. A styled run is wrapped in one inline span
  // so a highlighter background flows across its words and line breaks.
  const runs = segments.map((seg) => ({
    words: (typeof seg === "string" ? seg : seg.text).split(" ").filter(Boolean),
    className: typeof seg === "string" ? undefined : seg.className,
  }));
  const total = runs.reduce((n, r) => n + r.words.length, 0);
  const label = runs.flatMap((r) => r.words).join(" ");

  const word = (w: string, i: number) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
      <motion.span
        className="inline-block"
        initial={{ y: reduce ? 0 : "105%", opacity: reduce ? 0 : 1 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: SILK, delay: delay + i * 0.055 }}
      >
        {w}
      </motion.span>
    </span>
  );

  let index = 0;
  return (
    <Tag id={id} className={className} aria-label={label}>
      {runs.map((run, r) => {
        const nodes: ReactNode[] = [];
        run.words.forEach((w, j) => {
          nodes.push(word(w, index));
          index += 1;
          if (j < run.words.length - 1) nodes.push(" ");
        });
        const tail = index < total ? " " : null;
        return (
          <span key={r} aria-hidden="true">
            {run.className ? (
              <span
                className={run.className}
                style={{ ["--kwt-mark-delay" as string]: `${(delay + index * 0.055 + 0.35).toFixed(2)}s` }}
              >
                {nodes}
              </span>
            ) : (
              nodes
            )}
            {tail}
          </span>
        );
      })}
    </Tag>
  );
}

// ─── Scroll-lit paragraph ───────────────────────────────────────────────────
function LitWord({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <motion.span style={{ opacity }} className="transition-none">
      {children}
    </motion.span>
  );
}

/**
 * A paragraph whose words light up as it is scrolled through — reading pace,
 * set by the reader. Accent words can be passed as { text, className }.
 */
export function ScrollLitText({ segments, className }: { segments: Segment[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });

  const words: { word: string; className?: string }[] = [];
  for (const seg of segments) {
    const text = typeof seg === "string" ? seg : seg.text;
    const cls = typeof seg === "string" ? undefined : seg.className;
    for (const w of text.split(" ").filter(Boolean)) words.push({ word: w, className: cls });
  }

  if (reduce) {
    return (
      <p ref={ref} className={className}>
        {words.map((w, i) => (
          <span key={i} className={w.className}>{w.word}{i < words.length - 1 ? " " : ""}</span>
        ))}
      </p>
    );
  }

  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => {
        const start = i / words.length;
        const end = start + 1 / words.length;
        return (
          <span key={i} className={w.className}>
            <LitWord progress={scrollYProgress} range={[start, end]}>{w.word}</LitWord>
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </p>
  );
}
