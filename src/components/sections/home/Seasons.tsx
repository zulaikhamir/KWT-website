import { useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

import { cn } from "@/lib/utils";
import { useScene } from "@/components/three/useScene";
import type { ChinarScene } from "@/components/three/chinarScene";

import chinarStill from "@/assets/home/chinar.webp";

/** A year on the chinar, and a stage of working life for each season. */
const SEASONS = [
  { name: "Sonth", english: "spring", title: "Just starting", body: "Student, beginner, or beginning again. Ask everything. Nobody here is keeping count." },
  { name: "Grishm", english: "summer", title: "In full stride", body: "At work, in the lab, or building your own thing. Meet the women doing it too." },
  { name: "Harud", english: "autumn", title: "Lots to share", body: "You’ve been at this a while. What you know could change someone’s first year." },
  { name: "Wandh", english: "winter", title: "Taking a pause", body: "A break, a move, a change of plan. You’re still one of us, and the kangri is warm." },
] as const;

const HEADING = "There’s a place for you in every season.";

const loadChinar = async () => {
  const [{ createChinarScene }, { loadChinarAssets }] = await Promise.all([import("@/components/three/chinarScene"), import("@/components/three/chinarTree")]);
  const assets = await loadChinarAssets();
  return (el: HTMLCanvasElement) => createChinarScene(el, assets);
};

/** Scroll position -> time of year. Each season holds for a moment before the next one comes. */
function seasonAt(p: number) {
  const x = Math.min(3, Math.max(0, p * 3.5 - 0.25));
  const t = x % 1;
  return Math.floor(x) + t * t * (3 - 2 * t);
}

/** Who KWT is for: anyone, at any point in a career. The tree tells it. */
export default function Seasons() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return (
    <section id="seasons" aria-labelledby="seasons-heading" className="relative bg-white text-[var(--color-primary)]">
      {reduce || failed ? <StillYear /> : <LiveYear onFail={() => setFailed(true)} />}
      {/* Dusk over the snow, down to the navy of the footer. */}
      <div aria-hidden="true" className={cn("pointer-events-none relative", reduce || failed ? "h-[34svh] bg-[linear-gradient(to_bottom,#fff_0%,#d5deef_20%,#8d9dc6_46%,#465485_70%,#212b51_88%,#131c38_100%)]" : "-mt-[8svh] h-[44svh] bg-[linear-gradient(to_bottom,rgb(214_222_240/0)_0%,rgb(214_222_240/0.45)_9%,#d3dbee_18.5%,#b3bfdc_33%,#7f90bd_52%,#435182_72%,#212b51_88%,#131c38_100%)]")} />
    </section>
  );
}

function StillYear() {
  return (
    <div className="pb-24">
      <div className="relative">
        <img src={chinarStill} alt="An old chinar in autumn, crimson and gold, with leaves on the ground and snow on the mountains behind" loading="lazy" className="h-[60svh] w-full object-cover object-[72%_60%]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,#a9cff3_0%,rgb(169_207_243/0.4)_9%,rgb(169_207_243/0)_24%,rgb(255_255_255/0)_72%,#fff_100%)]" />
      </div>
      <div className="mx-auto max-w-6xl px-6 pt-16 lg:px-8">
        <h2 id="seasons-heading" className="heading max-w-[14ch]">{HEADING}</h2>
        <ul className="mt-12 grid gap-x-16 gap-y-12 sm:grid-cols-2">
          {SEASONS.map((s) => (
            <li key={s.name}>
              <p className="text-[var(--color-secondary)]">{s.name}, {s.english}</p>
              <h3 className="mt-1 text-[1.75rem] font-semibold tracking-[-0.03em]">{s.title}</h3>
              <p className="lede mt-2 max-w-[26rem]">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function LiveYear({ onFail }: { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: holder, offset: ["start start", "end end"] });
  const scene = useScene<ChinarScene>(holder, canvas, loadChinar, {
    onReady: (s) => { s.setSeason(seasonAt(scrollYProgress.get())); setReady(true); },
    onFail,
  });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const s = seasonAt(p);
    scene.current?.setSeason(s);
    setActive(Math.round(s));
  });

  const goTo = (i: number) => {
    const el = holder.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.25) / 3.5) * (el.offsetHeight - window.innerHeight), behavior: "smooth" });
  };

  return (
    <div
      ref={holder}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") scene.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      }}
      className="h-[420svh]"
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-linear-to-b from-[#a9cff3] to-[#fdeaee]">
        <canvas
          ref={canvas}
          role="img"
          aria-label="An old chinar below snowy mountains. As you scroll it goes from young spring leaves to summer green, crimson autumn, and bare branches in the snow."
          className={cn("absolute inset-0 size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        />
        {/* A little mist over the meadow, so the words stay clear of the grass. */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[38svh] bg-linear-to-t from-white/65 via-white/45 to-white/0 lg:h-[46svh] lg:w-[62%] lg:bg-[radial-gradient(ellipse_at_22%_72%,rgb(255_255_255/0.62),rgb(255_255_255/0.4)_38%,transparent_70%)]" />
        <div className="relative mx-auto flex h-full max-w-6xl flex-col px-6 pt-[calc(var(--nav-height)+1.5rem)] pb-8 lg:px-8 lg:pt-[calc(var(--nav-height)+6svh)] lg:pb-[7svh]">
          <h2 id="seasons-heading" className="heading max-w-[12ch]">{HEADING}</h2>

          <ul className="mt-auto grid lg:max-w-[25rem]">
            {SEASONS.map((s, i) => (
              <li key={s.name} className={cn("col-start-1 row-start-1 self-end transition-[opacity,translate] duration-500", i === active ? "opacity-100" : "opacity-0", i > active && "translate-y-4", i < active && "-translate-y-4")}>
                <h3 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em]">{s.title}</h3>
                <p className="lede mt-3 !text-[var(--color-primary)]">{s.body}</p>
              </li>
            ))}
          </ul>

          <ul aria-label="Seasons" className="mt-7 flex gap-5 sm:gap-7">
            {SEASONS.map((s, i) => (
              <li key={s.name}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === active ? "step" : undefined}
                  className={cn(
                    "cursor-pointer border-b-2 py-2 text-left text-[1rem] font-medium transition-[border-color,opacity] duration-300 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pink",
                    i === active ? "border-current" : "border-transparent opacity-80 hover:opacity-100",
                  )}
                >
                  {s.name}
                  <span className="sr-only">, {s.english}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
