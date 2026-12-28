import { cn } from "@/lib/utils";

/*
 * The eight-point star at the heart of khatamband — the geometric wooden
 * ceilings of Kashmiri homes and shrines. Two overlapping squares; used as
 * the site's small mark (eyebrows, bullets, the hero badge).
 */
const R = 11;
const r = R * 0.7654; // inner radius where the two squares cross
const POINTS = Array.from({ length: 16 }, (_, i) => {
  const a = (Math.PI / 8) * i - Math.PI / 2;
  const rad = i % 2 === 0 ? R : r;
  return `${(12 + rad * Math.cos(a)).toFixed(2)},${(12 + rad * Math.sin(a)).toFixed(2)}`;
}).join(" ");

type Props = {
  className?: string;
  /** Outline instead of a solid star. */
  outline?: boolean;
  title?: string;
};

export default function KhatamStar({ className, outline = false, title }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={cn("inline-block shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <polygon
        points={POINTS}
        fill={outline ? "none" : "currentColor"}
        stroke={outline ? "currentColor" : "none"}
        strokeWidth={outline ? 1.4 : 0}
        strokeLinejoin="round"
      />
      {!outline && <circle cx="12" cy="12" r="2.6" fill="white" opacity="0.9" />}
    </svg>
  );
}
