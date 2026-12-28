import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { RiseText } from "@/components/brand/motion";
import { SILK } from "@/components/brand/easing";
import { useScene } from "@/components/three/useScene";
import type { CeilingScene } from "@/components/three/ceilingScene";

import ceilingStill from "@/assets/about/ceiling.webp";

const loadCeiling = () => import("@/components/three/ceilingScene").then((m) => m.loadCeiling());

const FRAME = "absolute inset-0 size-full";
const ALT = "A khatamband ceiling of walnut stars and crosses, fitted edge to edge";

function LiveCeiling({ onFail }: { onFail: () => void }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useScene<CeilingScene>(holder, canvas, loadCeiling, { onFail });
  return (
    <div
      ref={holder}
      className={FRAME}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        scene.current?.setPointer({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 });
      }}
      onPointerLeave={() => scene.current?.setPointer(null)}
    >
      <canvas ref={canvas} role="img" aria-label={ALT} className={FRAME} />
    </div>
  );
}

/** What KWT is, said with a ceiling: no nails, only neighbours. */
export default function AboutHero() {
  const reduce = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return (
    <section aria-labelledby="about-heading" data-nav-over data-nav-light className="relative -mt-(--nav-height) flex min-h-svh flex-col justify-end overflow-hidden bg-[linear-gradient(#2b170e_18%,#fff_54%)]">
      {reduce || failed
        ? <img src={ceilingStill} alt={ALT} className={`${FRAME} object-cover object-top`} />
        : <LiveCeiling onFail={() => setFailed(true)} />}
      <div className="pointer-events-none relative mx-auto grid w-full max-w-6xl items-end gap-x-16 gap-y-6 px-6 pt-[52svh] pb-12 sm:pb-16 lg:grid-cols-[1.25fr_1fr] lg:px-8">
        <RiseText id="about-heading" className="display max-w-[11ch]" segments={["Held together by each other."]} delay={0.5} />
        <motion.p
          className="lede max-w-[30rem] lg:pb-2"
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: SILK, delay: 1.1 }}
        >
          A khatamband ceiling has no nails. Every piece of wood stays up because of the pieces around it. KWT is
          Kashmiri women in technology, holding each other up the same way.
        </motion.p>
      </div>
    </section>
  );
}
