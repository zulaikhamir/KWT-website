import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";
import { drawStitch, sewSprig, sewWord } from "@/components/brand/stitches";
import { Reveal } from "@/components/brand/motion";

const NAVY = "#22346b", MADDER = "#a3244e", ROSE = "#dd6189", SAFFRON = "#dd9a35", GREEN = "#4c7259";

const values = [
  {
    title: "Community",
    body: "We make space for people to connect, ask questions, share experiences, and help each other.",
    yarn: MADDER,
    sprig: { stem: GREEN, leaf: GREEN, petal: ROSE, heart: SAFFRON },
  },
  {
    title: "Growth",
    body: "There is always something new to learn, and someone new to learn from.",
    yarn: GREEN,
    sprig: { stem: GREEN, leaf: "#6b8f5c", petal: SAFFRON, heart: MADDER },
  },
  {
    title: "Inclusion",
    body: "There is a place here for every Kashmiri woman, wherever she is in her journey.",
    yarn: NAVY,
    sprig: { stem: GREEN, leaf: GREEN, petal: "#5673c4", heart: SAFFRON },
  },
  {
    title: "Empowerment",
    body: "We want women to have the knowledge, connections, and confidence to move forward.",
    yarn: ROSE,
    sprig: { stem: GREEN, leaf: GREEN, petal: MADDER, heart: SAFFRON },
  },
];
type Value = (typeof values)[number];

const SEW_SECONDS = 2.6;

/** The word, sewn into the cloth the first time it is seen. */
function Embroidery({ value, seed }: { value: Value; seed: number }) {
  const reduce = useReducedMotion();
  const holder = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const needle = useRef<SVGSVGElement>(null);
  const [sewn, setSewn] = useState(false);

  useEffect(() => {
    const box = holder.current!, el = canvas.current!;
    const g = el.getContext("2d");
    if (!g) return;
    let raf = 0, cancelled = false, seen = false, finished = false, drawnWidth = 0;

    const sew = (instantly: boolean) => {
      cancelAnimationFrame(raf);
      const width = (drawnWidth = box.clientWidth);
      const size = parseFloat(getComputedStyle(box).fontSize);
      const height = box.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      el.width = width * ratio;
      el.height = height * ratio;
      g.scale(ratio, ratio);

      const word = sewWord(value.title, `700 ${size}px "Mona Sans Variable", sans-serif`, size, size * 0.92, value.yarn);
      const from = word.width + size * 0.22;
      const room = width - from - size * 0.3;
      const stitches = room > size * 0.9 ? [...word.stitches, ...sewSprig(from, size * 0.72, room, size, value.sprig, seed)] : word.stitches;

      const start = performance.now();
      let done = 0;
      const frame = (now: number) => {
        const t = instantly ? 1 : Math.min(1, (now - start) / (SEW_SECONDS * 1000));
        const until = Math.ceil(stitches.length * (1 - (1 - t) ** 1.6));
        for (; done < until; done++) drawStitch(g, stitches[done]);
        const last = stitches[Math.max(0, done - 1)];
        if (last && needle.current) needle.current.style.transform = `translate(${last.x2}px, ${last.y2}px)`;
        if (needle.current) needle.current.style.opacity = t < 1 ? "1" : "0";
        if (t < 1) raf = requestAnimationFrame(frame);
        else finished = true;
      };
      setSewn(true);
      frame(start);
    };

    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || seen) return;
      seen = true;
      io.disconnect();
      document.fonts.load('700 100px "Mona Sans Variable"').finally(() => { if (!cancelled) sew(!!reduce); });
    }, { threshold: 0.5 });
    io.observe(box);
    const ro = new ResizeObserver(() => { if (drawnWidth && box.clientWidth !== drawnWidth) sew(true); });
    ro.observe(box);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      if (!finished) g.clearRect(0, 0, el.width, el.height);
    };
  }, [reduce, seed, value]);

  return (
    <h3 ref={holder} className="relative h-[1.3em] text-[clamp(2.4rem,11vw,3.25rem)] font-bold leading-[1.3] md:text-[clamp(2.7rem,6vw,4.4rem)] tracking-[-0.03em]">
      {/* The pattern a naqqash prints on the cloth before the needle starts. */}
      <span className={cn("transition-opacity duration-1000", sewn ? "opacity-0" : "opacity-15")} style={{ color: value.yarn }}>{value.title}</span>
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      <svg ref={needle} aria-hidden="true" viewBox="0 0 90 60" className="pointer-events-none absolute top-0 left-0 h-[60px] w-[90px] overflow-visible opacity-0 transition-opacity duration-500">
        <path d="M0 0 82 -46" stroke="#5b6170" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M2 -1.8 80 -45.6" stroke="#eef0f5" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M80 -45C104 -48 96 -8 62 6S18 22 0 1" fill="none" stroke={value.yarn} strokeWidth="1.6" />
      </svg>
    </h3>
  );
}

/** Four values, embroidered on a pashmina. */
export default function Values() {
  return (
    <section id="values" aria-labelledby="values-heading" className="relative mb-10">
      <div className="bg-[#f3eadc] bg-[repeating-linear-gradient(0deg,rgba(120,85,50,0.055)_0_1px,transparent_1px_3px),repeating-linear-gradient(90deg,rgba(255,255,255,0.4)_0_1px,transparent_1px_3px)]">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-8">
          <Reveal>
            <h2 id="values-heading" className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.036em] text-[var(--color-primary)]">The threads that run through all of it.</h2>
          </Reveal>
          <ul className="mt-9 grid gap-x-16 gap-y-9 sm:mt-12 sm:gap-y-12 md:grid-cols-2">
            {values.map((v, i) => (
              <li key={v.title}>
                <Embroidery value={v} seed={i + 1} />
                <p className="mt-1 max-w-[27rem] text-[1.0625rem] leading-relaxed text-[var(--color-primary)]">{v.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {/* The fringe at the end of the shawl */}
      <div aria-hidden="true" className="h-6 bg-[repeating-linear-gradient(90deg,#e6d8c3_0_1.5px,#f3eadc_1.5px_3px,transparent_3px_7px)]" />
    </section>
  );
}
