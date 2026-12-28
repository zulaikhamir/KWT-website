import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

import { cn } from "@/lib/utils";
import { useScene } from "@/components/three/useScene";
import type { CharChinarScene } from "@/components/three/charChinarScene";

import islandStill from "@/assets/home/char-chinar.webp";
import seatStill from "@/assets/home/char-chinar-seat.webp";

/** One tree for each stage of working life, left to right as you row in. */
const TREES = [
  { title: "Just starting", season: "Sonth", english: "spring" },
  { title: "In full stride", season: "Grishm", english: "summer" },
  { title: "Lots to share", season: "Harud", english: "autumn" },
  { title: "Taking a pause", season: "Wandh", english: "winter" },
] as const;

const HEADING = "Four trees, and a place in the middle for you.";
const INTRO = "Char Chinar is an island in Dal Lake, named after its four chinars. Ours has one for every season of a career.";

function Invite({ onLean }: { onLean?: (on: boolean) => void }) {
  return (
    <>
      <h3 className="heading">Come sit with us.</h3>
      <p className="mt-4 max-w-[24rem] text-balance text-[1.0625rem] leading-relaxed sm:text-[1.1875rem]">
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
    </>
  );
}

/** The end of the page: an island where every season has a tree, and one cushion is free. */
export default function CharChinar() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return (
    <section id="char-chinar" aria-labelledby="char-chinar-heading" className="relative bg-white text-[var(--color-primary)]">
      {reduce || failed ? <StillIsland /> : <LiveIsland onFail={() => setFailed(true)} />}
    </section>
  );
}

function StillIsland() {
  return (
    <div className="flex flex-col items-center pt-24 text-center">
      <h2 id="char-chinar-heading" className="heading max-w-[23ch] px-6">{HEADING}</h2>
      <p className="mt-4 max-w-[34rem] text-balance px-6 text-[1.0625rem] leading-relaxed sm:text-[1.1875rem]">{INTRO}</p>
      <img src={islandStill} alt="Char Chinar island in Dal Lake, its four chinars in spring, summer, autumn and winter, and a shikara rowing towards it" loading="lazy" className="mt-12 aspect-[4/3] w-full object-cover sm:aspect-[2/1]" />
      <ul aria-label="The four trees" className="grid w-full max-w-5xl grid-cols-2 gap-x-6 gap-y-8 px-6 py-14 md:grid-cols-4">
        {TREES.map((t) => (
          <li key={t.title}>
            <p className="text-[1.25rem] font-semibold tracking-[-0.02em]">{t.title}</p>
            <p>{t.season}, {t.english}</p>
          </li>
        ))}
      </ul>
      <img src={seatStill} alt="Two women on a carpet between the trees with a samovar, and one free cushion" loading="lazy" className="aspect-[4/3] w-full object-cover object-bottom sm:aspect-[2/1]" />
      <div className="flex flex-col items-center px-6 py-16"><Invite /></div>
    </div>
  );
}

function LiveIsland({ onFail }: { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLLIElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [rowing, setRowing] = useState(false);
  const { scrollYProgress } = useScroll({ target: holder, offset: ["start start", "end end"] });

  const load = async () => {
    const [{ createCharChinarScene }, { loadLakeAssets }, { loadChinarAssets }] = await Promise.all([
      import("@/components/three/charChinarScene"), import("@/components/three/lakeAssets"), import("@/components/three/chinarTree"),
    ]);
    const [lake, chinar] = await Promise.all([loadLakeAssets(), loadChinarAssets({ simple: true })]);
    return (el: HTMLCanvasElement) => createCharChinarScene(el, lake, chinar, labels.current as HTMLElement[]);
  };
  const scene = useScene<CharChinarScene>(holder, canvas, load, {
    onReady: (s) => { s.setProgress(scrollYProgress.get() / 0.9); setReady(true); },
    onFail,
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    scene.current?.setProgress(p / 0.9);
    setRowing(p > 0.11);
    setLeaving(p > 0.42);
    setArrived(p > 0.74);
  });

  return (
    <div
      ref={holder}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") scene.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      }}
      className="h-[340svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-[#eef3f9]">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Char Chinar island in Dal Lake, its four chinars each in a different season. A shikara rows in, and between the trees two women sit on a carpet with tea and one free cushion."
          className={cn("absolute inset-0 size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        />
        <div className={cn("absolute inset-x-0 top-0 flex flex-col items-center px-6 pt-[calc(var(--nav-height)+3svh)] text-center transition-[opacity,translate] duration-500", leaving && "-translate-y-4 opacity-0")}>
          <h2 id="char-chinar-heading" className="heading max-w-[23ch]">{HEADING}</h2>
          <p className={cn("mt-4 max-w-[34rem] text-balance text-[1.0625rem] leading-relaxed transition-opacity duration-500 sm:text-[1.1875rem]", rowing && "opacity-0")}>{INTRO}</p>
        </div>
        <ul aria-label="The four trees" className="pointer-events-none absolute inset-0">
          {TREES.map((t, i) => (
            <li key={t.title} ref={(el) => { labels.current[i] = el; }} className="absolute left-0 top-0 w-0 opacity-0">
              <span className="absolute bottom-0 left-0 flex w-max -translate-x-1/2 flex-col items-center text-center">
                <span className="text-[0.875rem] font-semibold leading-tight tracking-[-0.02em] sm:text-[1.25rem]">{t.title}</span>
                <span className="mt-0.5 text-[0.8125rem] sm:text-[1rem]">{t.season}<span className="max-sm:sr-only">, {t.english}</span></span>
              </span>
            </li>
          ))}
        </ul>
        <div inert={!arrived} className={cn("absolute inset-x-0 top-0 flex flex-col items-center px-6 pt-[calc(var(--nav-height)+5svh)] text-center transition-[opacity,translate] duration-700", !arrived && "translate-y-4 opacity-0")}>
          <Invite onLean={(on) => scene.current?.setJoined(on)} />
        </div>
      </div>
    </div>
  );
}
