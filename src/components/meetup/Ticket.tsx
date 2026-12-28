import { useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

import { cn } from "@/lib/utils";
import { MEETUP, MEETUP_IMAGES } from "@/data/meetup";

/** Deterministic barcode widths from a string, so server and client agree. */
function barcode(seed: string, count = 44): number[] {
  let h = 2166136261;
  return Array.from({ length: count }, (_, i) => {
    h ^= seed.charCodeAt(i % seed.length) + i;
    h = Math.imul(h, 16777619);
    return 1 + (Math.abs(h) % 3);
  });
}

const BARS = barcode("KWT-MEETUP-2027-KASHMIR");

/** Punches a half-circle notch into both side edges at vertical position `y`. */
function notchMask(y: string): React.CSSProperties {
  const half = (x: string) => `radial-gradient(circle 12px at ${x} ${y}, transparent 11.5px, #000 12px)`;
  const mask = `${half("0")} left / 51% 100% no-repeat, ${half("100%")} right / 51% 100% no-repeat`;
  return { WebkitMask: mask, mask };
}

/** An "admit one" ticket that tilts toward the pointer. */
export default function Ticket({ className }: { className?: string }) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-10, 10]), { stiffness: 140, damping: 16 });
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 140, damping: 16 });
  const shineX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);

  const onMove = (e: React.PointerEvent) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div className={cn("[perspective:1100px]", className)}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative w-[18rem] select-none text-[var(--m-ink)] drop-shadow-[0_30px_40px_rgba(21,24,29,0.3)]"
      >
        {/* Body and stub are separate pieces so the notches meet exactly at the perforation. */}
        <div className="relative overflow-hidden rounded-t-[1.1rem] bg-white" style={notchMask("100%")}>
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent mix-blend-soft-light"
            style={{ left: shineX, x: "-50%" }}
          />

          <div className="px-6 pt-6">
            <div className="flex items-center justify-between">
              <span className="m-mono !text-[0.625rem] text-[var(--m-ink)]/55">KWT · No. 0001</span>
              <span className="m-mono !text-[0.625rem] rounded-full bg-[var(--m-blush)] px-2 py-0.5">Admit one</span>
            </div>

            <p className="mt-6 text-[2.5rem] leading-[0.9] tracking-[-0.02em]">
              Meetup<span className="text-[var(--m-rose)]">.</span>
            </p>
            <p className="mt-2 text-[0.9375rem] text-[var(--m-ink)]/65">women in tech, Kashmir</p>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-dashed border-[var(--m-ink)]/25 pt-5">
              {[
                ["Date", MEETUP.dateShort],
                ["Spots", MEETUP.capacity],
                ["Where", MEETUP.region],
                ["Venue", MEETUP.venue ?? "Coming soon"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="m-mono !text-[0.5625rem] text-[var(--m-ink)]/50">{k}</dt>
                  <dd className="mt-1 text-[0.9375rem] font-medium tracking-[-0.01em]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="h-6" />

          {/* pressed chinar leaf, like a stamp */}
          <img
            src={MEETUP_IMAGES.chinarLeaf}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute top-[4.6rem] right-3 w-[4.5rem] rotate-[18deg] drop-shadow-[0_4px_6px_rgba(10,14,19,0.25)]"
          />
        </div>

        {/* stub */}
        <div className="relative rounded-b-[1.1rem] bg-white" style={notchMask("0")}>
          <div className="mx-5 border-t-2 border-dotted border-[var(--m-ink)]/25" aria-hidden="true" />
          <div className="flex items-end justify-between gap-4 px-6 pt-5 pb-6">
            <div className="flex h-11 items-stretch gap-[2px]" aria-hidden="true">
              {BARS.map((w, i) => (
                <span key={i} className="bg-[var(--m-ink)]" style={{ width: w, opacity: i % 7 === 0 ? 0.45 : 1 }} />
              ))}
            </div>
            <span className="m-mono !text-[0.5625rem] text-right leading-tight text-[var(--m-ink)]/55">
              Seat saved
              <br />
              for you
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
