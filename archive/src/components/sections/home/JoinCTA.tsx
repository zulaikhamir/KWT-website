import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

import { cn } from "@/lib/utils";
import { useScene } from "@/components/three/useScene";
import type { ClosingScene } from "@/components/three/closingScene";

import starStill from "@/assets/home/star.webp";
import starStillTall from "@/assets/home/star-tall.webp";

const loadStar = () => import("@/components/three/closingScene").then((m) => m.createClosingScene);

/** Scroll position within the section -> how far the boats have rowed in. */
const rowed = (p: number) => (p - 0.24) / 0.6;

function Invite({ onLean }: { onLean?: (on: boolean) => void }) {
  return (
    <div className="absolute inset-x-0 top-[13svh] flex flex-col items-center px-6 text-center md:inset-y-0 md:justify-center md:pb-[1svh]">
      <h2 id="join-cta-heading" className="max-w-[12ch] text-[clamp(2.5rem,min(5.4vw,7.4svh),4.25rem)] font-semibold leading-[1.03] tracking-[-0.04em] text-balance">
        We have space for you.
      </h2>
      <p className="mt-4 max-w-[22rem] text-[1.0625rem] leading-relaxed text-[var(--color-primary)]/85 sm:text-[1.1875rem]">
        Membership is free, and you don’t need to work in tech.
      </p>
      <Link
        to="/get-involved"
        onPointerEnter={() => onLean?.(true)}
        onPointerLeave={() => onLean?.(false)}
        onFocus={() => onLean?.(true)}
        onBlur={() => onLean?.(false)}
        className="btn btn-solid mt-7"
      >
        Join KWT
      </Link>
    </div>
  );
}

/** The end of the story: every boat finds its place, and one place is yours. */
export default function JoinCTA() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return (
    <section id="join" aria-labelledby="join-cta-heading" className="relative bg-white text-[var(--color-primary)]">
      {reduce || failed ? (
        <div className="relative h-svh min-h-[40rem] overflow-hidden">
          <picture>
            <source media="(max-width: 767px)" srcSet={starStillTall} />
            <img src={starStill} alt="Shikaras on a lake at morning, lined up as an eight-point star with one place left open" loading="lazy" className="absolute inset-0 size-full object-cover" />
          </picture>
          <Invite />
        </div>
      ) : <LiveStar onFail={() => setFailed(true)} />}
    </section>
  );
}

function LiveStar({ onFail }: { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const { scrollYProgress } = useScroll({ target: holder, offset: ["start end", "end end"] });
  const scene = useScene<ClosingScene>(holder, canvas, loadStar, {
    onReady: (s) => { s.setProgress(rowed(scrollYProgress.get())); setReady(true); },
    onFail,
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => scene.current?.setProgress(rowed(p)));

  return (
    <div ref={holder} className="h-[185svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Shikaras row in across a lake at morning and line up as an eight-point star, with one place left open"
          className={cn("absolute inset-0 size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        />
        <Invite onLean={(on) => scene.current?.setJoined(on)} />
      </div>
    </div>
  );
}
