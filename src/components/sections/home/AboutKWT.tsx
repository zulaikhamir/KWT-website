import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useNearestRow } from "@/lib/useNearestRow";
import { useScene } from "@/components/three/useScene";
import type { TableScene } from "@/components/three/tableScene";

import tableStill from "@/assets/home/table.webp";

/** Four things on the table, in the order the scene lays them out. */
const WAYS = [
  { title: "Learn", body: "Workshops, talks, resources, and ideas worth exploring.", cta: "Explore our events", href: "/events" },
  { title: "Connect", body: "Talk to Kashmiri students, engineers, researchers, and founders. Someone here has been where you are.", cta: "Get to know us", href: "/about" },
  { title: "Grow", body: "Find mentors, opportunities, and people who can help you move forward, whatever stage you’re at.", cta: "See how membership works", href: "/get-involved#faq" },
  { title: "Give back", body: "Share what you know, and help the next woman find her way.", cta: "Find your way to help", href: "/get-involved" },
] as const;

const loadTable = async () => {
  const [{ createTableScene }, assets] = await Promise.all([
    import("@/components/three/tableScene"),
    import("@/components/three/tableAssets").then((m) => m.loadTableAssets()),
  ]);
  return (el: HTMLCanvasElement) => createTableScene(el, assets);
};

function Way({ way }: { way: (typeof WAYS)[number] }) {
  return (
    <>
      <h3 className="text-[clamp(2.25rem,4.4vw,3.75rem)] font-semibold leading-none tracking-[-0.04em]">{way.title}</h3>
      <p className="mt-4 max-w-[26rem] text-[1.125rem] leading-relaxed text-[var(--color-primary)]/85 sm:text-[1.25rem]">{way.body}</p>
      <Link to={way.href} className="group mt-7 inline-flex items-center gap-4 rounded-full pr-3 text-[1.125rem] font-semibold tracking-[-0.015em] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pink sm:text-[1.1875rem]">
        {/* The arrow leaves on one side and arrives from the other. */}
        <span aria-hidden="true" className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--color-primary)] text-white transition-colors duration-500 group-hover:bg-pink-deep group-focus-visible:bg-pink-deep">
          <ArrowRight className="size-5 transition-transform duration-500 ease-[var(--ease-silk)] group-hover:translate-x-9 group-focus-visible:translate-x-9" />
          <ArrowRight className="absolute size-5 -translate-x-9 transition-transform duration-500 ease-[var(--ease-silk)] group-hover:translate-x-0 group-focus-visible:translate-x-0" />
        </span>
        <span className="bg-linear-to-r from-current to-current bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-1 transition-[background-size] duration-500 ease-[var(--ease-silk)] group-hover:bg-[length:100%_2px] group-focus-visible:bg-[length:100%_2px]">
          {way.cta}
        </span>
      </Link>
    </>
  );
}

/** What KWT is, in four objects. Each one opens onto a different page. */
export default function AboutKWT() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return (
    <section id="about-kwt" aria-labelledby="about-heading" className="bg-white text-[var(--color-primary)]">
      {reduce || failed ? <StillTable /> : <LiveTable onFail={() => setFailed(true)} />}
    </section>
  );
}

function StillTable() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24 lg:px-8">
      <h2 id="about-heading" className="heading max-w-[12ch]">What we do for each other.</h2>
      <img src={tableStill} alt="A round, carved Kashmiri walnut table with a laptop open on the KWT home page, resting on two clothbound tech books, an engraved silver samovar with noon chai, and a kangri" loading="lazy" className="mx-auto mt-6 w-full max-w-4xl" />
      <ul className="mt-10 grid gap-x-16 gap-y-14 sm:grid-cols-2">
        {WAYS.map((w) => <li key={w.title}><Way way={w} /></li>)}
      </ul>
    </div>
  );
}

function LiveTable({ onFail }: { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const list = useRef<HTMLUListElement>(null);
  // The row nearest the reading line decides which object comes round.
  const active = useNearestRow(list, () => (window.innerWidth >= 1024 ? 0.52 : 0.74));
  const [ready, setReady] = useState(false);
  const scene = useScene<TableScene>(holder, canvas, loadTable, {
    onReady: (s) => { s.setItem(active); setReady(true); },
    onFail,
  });

  useEffect(() => { scene.current?.setItem(active); }, [active, scene]);

  return (
    <div
      ref={holder}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") scene.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
      }}
      className="lg:grid"
    >
      <div className="mx-auto w-full max-w-6xl px-6 pt-20 lg:pointer-events-none lg:relative lg:z-10 lg:col-start-1 lg:row-start-1 lg:px-8 lg:pt-32">
        <h2 id="about-heading" className="heading max-w-[11ch]">What we do for each other.</h2>
      </div>

      <div className="sticky top-0 z-10 h-[calc(46svh+var(--nav-height))] bg-white pt-(--nav-height) after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-10 after:bg-linear-to-b after:from-white after:to-white/0 lg:pt-0 lg:after:hidden lg:z-0 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:h-svh lg:self-start">
        <canvas
          ref={canvas}
          role="img"
          aria-label="A round walnut table that turns as you scroll, with a laptop on two tech books, an engraved silver samovar with noon chai, a young chinar in a white pot, and a kangri"
          className={cn("size-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
        />
      </div>

      <ul ref={list} className="mx-auto w-full max-w-6xl px-6 pb-10 lg:pointer-events-none lg:relative lg:z-10 lg:col-start-1 lg:row-start-2 lg:px-8 lg:pb-[14svh]">
        {WAYS.map((w, i) => (
          <li key={w.title} className="flex min-h-[44svh] items-center lg:min-h-[64svh]">
            <div className={cn("transition-opacity duration-500 focus-within:opacity-100 lg:pointer-events-auto lg:max-w-[27rem]", i !== active && "lg:opacity-35")}><Way way={w} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}
