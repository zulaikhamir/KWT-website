import "@fontsource-variable/geist-mono/index.css";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";

import { cn } from "@/lib/utils";
import { ROWS, YARNS, readRow } from "@/components/three/carpetPattern";
import type { CarpetScene } from "@/components/three/carpetScene";

import loomStill from "@/assets/home/loom.webp";

/** Rows of code visible at once; the last one is being tied right now. */
const VISIBLE = 4;

const MONO = "font-['Geist_Mono_Variable',ui-monospace,Menlo,monospace] text-[0.875rem] tracking-[-0.02em] text-[var(--color-primary)]";
const FADE = "[mask-image:linear-gradient(to_right,black_80%,transparent)]";

/** One row of the carpet as a line of code: its number, then hex × knots. */
function CodeRow({ row, className }: { row: number; className?: string }) {
  return (
    <p className={cn("flex h-7 items-center gap-4 overflow-hidden whitespace-nowrap", FADE, className)}>
      <span className="w-[2ch] shrink-0 text-right text-[var(--color-secondary)]/70">{row >= 0 && row + 1}</span>
      {/* Half the row is enough to read: the other half mirrors it. */}
      {row >= 0 && readRow(row).slice(0, 5).map((k, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-[3px] ring-1 ring-black/10" style={{ background: YARNS[k.yarn].hex }} />
          {YARNS[k.yarn].hex}<span className="text-pink-deep">×{k.count}</span>
        </span>
      ))}
    </p>
  );
}

/** The carpet as a running program. The comment is what the weaver reads aloud; the line under it is the same thing in hex. */
function Program({ row }: { row: number }) {
  const done = row >= ROWS - 1;
  const line = readRow(row);
  const spoken = line.slice(0, 5).map((k) => `${k.count} ${YARNS[k.yarn].name}`).join(", ") + (line.length > 5 ? "…" : "");
  return (
    <div aria-hidden="true" className={MONO}>
      <p className="h-7 leading-7"><span className="text-pink-deep">while</span> (weaving) {"{"}</p>
      {Array.from({ length: VISIBLE - 1 }, (_, i) => (
        <div key={i} className={cn(i < 2 && "[@media(max-height:800px)]:hidden")} style={{ opacity: 0.2 + i * 0.16 }}><CodeRow row={row - (VISIBLE - 1) + i} /></div>
      ))}
      <p className={cn("mt-1 h-7 overflow-hidden whitespace-nowrap pl-[calc(2ch+1rem)] leading-7 text-[var(--color-secondary)]", FADE)}>{"// “"}{spoken}{"”"}</p>
      <CodeRow row={row} className="font-medium" />
      <p className="h-7 leading-7">{"}"}{done && <span className="text-[var(--color-secondary)]"> {"// shipped, "}{ROWS} rows, no bugs</span>}</p>
    </div>
  );
}

/** Talim: the coded script Kashmiri carpets are woven from, woven live. */
export default function Talim() {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CarpetScene | null>(null);
  const [flat, setFlat] = useState(false);
  const [row, setRow] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start 0.75", "end end"] });

  // Finish weaving a little before the section lets go.
  const woven = (p: number) => Math.min(1, p / 0.86);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (reduce) return;
    scene.current?.setProgress(woven(p));
    setRow(Math.min(ROWS - 1, Math.floor(woven(p) * ROWS)));
  });

  useEffect(() => {
    if (reduce) return;
    let cancelled = false;
    let onScreen = false;
    const el = canvas.current!;
    const sync = () => scene.current?.setActive(onScreen && !document.hidden);

    // Only fetch the scene once the visitor is getting close to it.
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen && !scene.current) {
        import("@/components/three/carpetScene")
          .then(({ createCarpetScene }) => {
            if (cancelled || scene.current) return;
            scene.current = createCarpetScene(el);
            scene.current.setProgress(woven(scrollYProgress.get()));
            sync();
          })
          .catch(() => { if (!cancelled) setFlat(true); });
      }
      sync();
    }, { rootMargin: "60% 0px" });
    io.observe(section.current!);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      scene.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2, true);
    };
    const leave = () => scene.current?.setPointer(0, 0, false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelled = true;
      io.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", sync);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [reduce, scrollYProgress]);

  const still = reduce || flat;

  return (
    <section ref={section} id="talim" aria-labelledby="talim-heading" className={cn("relative bg-white", still ? "py-24" : "h-[260svh]")}>
      <div className={cn("overflow-hidden", !still && "sticky top-0 h-svh")}>
        <div className="mx-auto grid h-full max-w-6xl content-start gap-x-10 px-6 pt-20 lg:grid-cols-[1fr_1.25fr] lg:content-center lg:items-center lg:px-8 lg:pt-(--nav-height)">
          <div className="relative z-10">
            <h2 id="talim-heading" className="heading max-w-[12ch] lg:text-[clamp(2.5rem,min(5vw,7.6svh),4.25rem)]">Kashmir wrote code long before computers.</h2>
            <p className="lede mt-5 max-w-[30rem]">
              Our carpets are woven from talim, a script that says which colour to tie and how many knots.
              One weaver reads it aloud. The rest build it, row by row.
            </p>
            <p className="lede mt-4 hidden max-w-[30rem] !text-[var(--color-primary)] sm:block">
              KWT is a fork of that idea. One of us reads the line, another commits the knot, and nobody ships alone.
            </p>
            <div className="mt-8 hidden lg:block [@media(max-height:800px)]:mt-5"><Program row={still ? ROWS - 1 : row} /></div>
          </div>
          <div className={cn("relative lg:!-ml-10 lg:!mr-[min(0px,calc((72rem-100vw)/2-2rem))] lg:-mt-(--nav-height) lg:h-svh", still ? "flex h-[60svh] items-center justify-center" : "-mx-6 h-[56svh] lg:mx-0")}>
            {still ? (
              <img src={loomStill} width={1058} height={1437} loading="lazy" alt="A finished carpet on a wooden loom, with KWT knotted into a flowered medallion and balls of wool hanging above it" className="h-full w-auto object-contain lg:h-[84%]" />
            ) : (
              <canvas
                ref={canvas}
                role="img"
                aria-label="An upright wooden loom. As you scroll, a carpet is knotted row by row from hanging balls of wool, until the letters KWT appear in a flowered medallion."
                className="absolute inset-0 size-full [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent,black_11%),linear-gradient(to_bottom,transparent,black_9%,black_80%,transparent_91%)] lg:[mask-image:linear-gradient(to_right,transparent,black_11%),linear-gradient(to_bottom,transparent,black_9%,black_84%,transparent)]"
              />
            )}
            {!still && (
              <div aria-hidden="true" className={cn("absolute inset-x-6 bottom-3 lg:hidden", MONO)}><CodeRow row={row} /></div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
