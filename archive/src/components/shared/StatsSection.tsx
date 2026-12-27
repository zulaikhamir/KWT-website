import { cn } from "@/lib/utils";
import { KWT_STATS, type StatItem } from "@/data/stats";
import { useCountUp, useInView } from "@/hooks/useCountUp";

// ─── Single stat: big number, label, context — for navy surfaces ─────────────
function Stat({ value, label, context }: StatItem) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const displayValue = useCountUp(value, inView);

  return (
    <div ref={ref} className="border-t border-white/15 pt-6">
      <p className="text-[clamp(2.75rem,4.8vw,4.25rem)] font-semibold leading-[0.9] tracking-[-0.055em] tabular-nums text-white">
        {displayValue}
      </p>
      <p className="mt-4 text-[1.0625rem] font-semibold text-pink-soft">{label}</p>
      {context && <p className="mt-1 text-[0.875rem] leading-6 text-white/55">{context}</p>}
    </div>
  );
}

// ─── Stats row ────────────────────────────────────────────────────────────────
export default function StatsSection({ className }: { className?: string }) {
  return (
    <div className={cn("grid w-full gap-x-10 gap-y-10 sm:grid-cols-3", className)}>
      {KWT_STATS.map((stat) => (
        <Stat key={stat.label} {...stat} />
      ))}
    </div>
  );
}
