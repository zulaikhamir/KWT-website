import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/*
 * A multiplayer cursor — the little named pointer you see when people build
 * something together in the same file. Used sparingly to say "women building,
 * together" without a single line of copy.
 */

type Tone = "pink" | "blue" | "navy";

const TONES: Record<Tone, { fill: string; chip: string }> = {
  pink: { fill: "var(--color-pink)", chip: "bg-pink text-white" },
  blue: { fill: "var(--color-blue)", chip: "bg-blue text-white" },
  navy: { fill: "var(--color-primary)", chip: "bg-[var(--color-primary)] text-white" },
};

type CursorProps = {
  name: string;
  tone?: Tone;
  className?: string;
  /** Wander path in px, relative to the resting spot. */
  path?: { x: number[]; y: number[] };
  duration?: number;
  delay?: number;
};

export default function Cursor({
  name,
  tone = "pink",
  className,
  path = { x: [0, 18, -6, 0], y: [0, -10, 8, 0] },
  duration = 9,
  delay = 0,
}: CursorProps) {
  const reduce = useReducedMotion();
  const t = TONES[tone];

  return (
    <motion.div
      aria-hidden="true"
      className={cn("pointer-events-none absolute z-20 select-none", className)}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={
        reduce
          ? { opacity: 1, scale: 1 }
          : { opacity: 1, scale: 1, x: path.x, y: path.y }
      }
      transition={
        reduce
          ? { duration: 0.3, delay }
          : {
              opacity: { duration: 0.4, delay },
              scale: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
              x: { duration, delay, repeat: Infinity, ease: "easeInOut" },
              y: { duration, delay, repeat: Infinity, ease: "easeInOut" },
            }
      }
    >
      <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow-[0_2px_3px_rgba(19,28,56,0.25)]">
        <path
          d="M2 1.5 L17.5 10.2 L10.4 11.6 L7.1 18.6 Z"
          fill={t.fill}
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          "ml-3.5 -mt-1 inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[0.75rem] font-medium leading-none shadow-[0_6px_14px_-6px_rgba(19,28,56,0.45)]",
          t.chip,
        )}
      >
        {name}
      </span>
    </motion.div>
  );
}
