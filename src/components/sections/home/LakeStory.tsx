import "@fontsource-variable/geist-mono/index.css";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

import { cn } from "@/lib/utils";
import { KWT_STATS } from "@/data/stats";
import type { LakeScene } from "@/components/three/lakeScene";

import dawn from "@/assets/lake/dawn.webp";
import dawnTall from "@/assets/lake/dawn-tall.webp";
import night from "@/assets/lake/night.webp";

const members = KWT_STATS.find((s) => s.icon === "members")!;
const countries = KWT_STATS.find((s) => s.icon === "countries")!;
/** "160+" -> 160: the number of lights on the lake follows the real stat. */
const LIGHTS = parseInt(members.value, 10) || 160;
const COUNTRIES = parseInt(countries.value, 10) || 6;

function Opening() {
  return (
    <>
      {/* Every coder's first line, said to Kashmir by its own name. */}
      <h1 id="hero-heading" className="display text-[clamp(min(2.6rem,10.4vw),min(5.9vw,9.3svh),5.25rem)] whitespace-nowrap !font-['Geist_Mono_Variable',ui-monospace,Menlo,monospace] !tracking-[-0.06em] [word-spacing:-0.14em]">
        Hello, Kasheer!
        <span aria-hidden="true" className="ml-[0.12em] inline-block h-[0.82em] w-[0.09em] rounded-[2px] bg-pink-deep align-[-0.06em] motion-safe:animate-caret-blink" />
      </h1>
      <p className="mx-auto mt-5 max-w-[35rem] text-pretty text-[1.0625rem] leading-relaxed text-[var(--color-primary)]/80 sm:text-[1.1875rem]">
        KWT is where Kashmiri women in tech find each other, learn together, and open doors for whoever comes next.
      </p>
    </>
  );
}

function Alone() {
  return (
    <>
      <h2 className="display !text-white">It can feel like it’s just you.</h2>
      <p className="lede mt-5 max-w-[26rem] !text-white/95">
        You look around the room for someone who sounds like home. After a while, you stop looking.
      </p>
    </>
  );
}

function Together() {
  return (
    <>
      <h2 className="display mx-auto max-w-[13ch] !text-white lg:max-w-none">It was never just you.</h2>
      <p className="lede mx-auto mt-5 max-w-[36rem] text-balance !text-white/90">
        All that time, we were looking for you too. More than {LIGHTS} of us, across {COUNTRIES} countries and counting, each keeping a light on.
      </p>
    </>
  );
}

/** How far the page scrolls while the story is told, and then while the next morning comes, in screens. */
const STORY = 3.8;
const MORNING = 0.95;
const storyAt = (scroll: number) => Math.min(1, (scroll * (STORY + MORNING)) / STORY);
const morningAt = (scroll: number) => Math.max(0, (scroll * (STORY + MORNING) - STORY) / MORNING);

/** A block of copy that fades and drifts with the scroll. */
function Beat({ progress, range, className, children }: { progress: MotionValue<number>; range: [number, number, number, number]; className?: string; children: React.ReactNode }) {
  const holdsStart = range[0] === range[1];
  const holdsEnd = range[2] === range[3];
  const opacity = useTransform(progress, range, [holdsStart ? 1 : 0, 1, 1, holdsEnd ? 1 : 0]);
  const y = useTransform(progress, range, [holdsStart ? 0 : 40, 0, 0, holdsEnd ? 0 : -40]);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  return (
    <motion.div style={{ opacity, y, visibility }} className={cn("absolute inset-x-0 px-6", className)}>
      {children}
    </motion.div>
  );
}

/** The same story as three still panels: reduced motion, or no WebGL. */
function StillStory() {
  return (
    <section aria-labelledby="hero-heading" className="relative -mt-(--nav-height)">
      <div data-nav-over className="relative flex min-h-svh flex-col items-center overflow-hidden px-6 pt-[22svh] text-center">
        <picture>
          <source media="(max-aspect-ratio: 17/20)" srcSet={dawnTall} />
          <img src={dawn} alt="A woman in a hijab working on a laptop in a shikara on Dal Lake at dawn" className="absolute inset-0 size-full object-cover" />
        </picture>
        <div className="relative"><Opening /></div>
      </div>
      <div className="bg-ink px-6 py-32 text-center"><div className="mx-auto flex max-w-3xl flex-col items-center"><Alone /></div></div>
      <div className="relative flex min-h-svh flex-col items-center overflow-hidden bg-ink px-6 pt-[20svh] text-center">
        <img src={night} alt="Many small boats lit up across the lake at night" loading="lazy" className="absolute inset-0 size-full object-cover" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[42svh] bg-linear-to-t from-white via-[#f3b9c6]/60 via-45% to-[#8a5f9c]/0" />
        <div className="relative"><Together /></div>
      </div>
    </section>
  );
}

/**
 * The opening of the site: a scroll-told story on Dal Lake.
 * Dawn, one boat. Dusk, up close. Night, everyone else's lights come on.
 * Then morning, whose mist becomes the white of the next section.
 */
export default function LakeStory() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return reduce || failed ? <StillStory /> : <LiveStory onFail={() => setFailed(true)} />;
}

function LiveStory({ onFail }: { onFail: () => void }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<LakeScene | null>(null);
  const [ready, setReady] = useState(false);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const story = useTransform(scrollYProgress, storyAt);
  const morning = useTransform(scrollYProgress, morningAt);
  const mist = useTransform(morning, [0.3, 1], ["100%", "0%"]);
  const farewell = useTransform(morning, [0.04, 0.3], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (s) => {
    scene.current?.setProgress(storyAt(s));
    scene.current?.setMorning(morningAt(s));
    section.current?.toggleAttribute("data-nav-light", storyAt(s) > 0.2 && morningAt(s) < 0.42);
  });

  useEffect(() => {
    let cancelled = false;
    let io: IntersectionObserver | undefined;
    const el = canvas.current!;
    const holder = section.current!;
    let onScreen = false;
    const sync = () => scene.current?.setActive(onScreen && !document.hidden);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      scene.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    };

    Promise.all([
      import("@/components/three/lakeScene"),
      import("@/components/three/lakeAssets").then((m) => m.loadLakeAssets()),
    ])
      .then(([{ createLakeScene }, assets]) => {
        if (cancelled) return;
        scene.current = createLakeScene(el, assets, { lights: LIGHTS, onReady: () => setReady(true) });
        scene.current.setProgress(storyAt(scrollYProgress.get()));
        scene.current.setMorning(morningAt(scrollYProgress.get()));
        io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); });
        io.observe(holder);
        document.addEventListener("visibilitychange", sync);
        window.addEventListener("pointermove", onPointer, { passive: true });
      })
      .catch(() => { if (!cancelled) onFail(); });

    return () => {
      cancelled = true;
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onPointer);
      scene.current?.dispose();
      scene.current = null;
    };
    // The scene is created once; progress reaches it through the ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={section} aria-labelledby="hero-heading" data-nav-over style={{ height: `${(STORY + MORNING + 1) * 100}svh` }} className="relative -mt-(--nav-height)">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#efd9de]">
        <picture aria-hidden="true">
          <source media="(max-aspect-ratio: 17/20)" srcSet={dawnTall} />
          <img src={dawn} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </picture>
        <canvas
          ref={canvas}
          role="img"
          aria-label="A shikara on Dal Lake. A woman in a hijab works on a laptop under its canopy while another rows. As you scroll, night falls and many other boats light up around them, and then it is morning again."
          className={cn("absolute inset-0 size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        />
        <Beat progress={story} range={[0, 0, 0.1, 0.19]} className="top-[clamp(6rem,min(22svh,61svh-15.5rem),14rem)] md:top-[clamp(6rem,min(22svh,61svh-13rem),14rem)] text-center">
          <Opening />
        </Beat>
        <Beat progress={story} range={[0.32, 0.41, 0.52, 0.59]} className="top-[13svh] sm:top-[15svh]">
          <div className="mx-auto max-w-6xl lg:px-2"><div className="max-w-[27rem]"><Alone /></div></div>
        </Beat>
        <motion.div style={{ opacity: farewell }}>
          <Beat progress={story} range={[0.76, 0.87, 1, 1]} className="top-[clamp(6rem,24svh-3.5rem,10rem)] sm:top-[clamp(7.5rem,20svh,12.5rem)] text-center">
            <Together />
          </Beat>
        </motion.div>
        {/* Mist off the lake. Its lower edge is the plain white the next section starts on. */}
        <motion.div aria-hidden="true" style={{ y: mist }} className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,#fff_0%,#fff_12%,rgb(255_255_255/0.9)_26%,rgb(255_255_255/0.6)_44%,rgb(255_255_255/0.26)_68%,rgb(255_255_255/0)_100%)]" />
      </div>
    </section>
  );
}
