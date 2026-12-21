import { Link } from "react-router-dom";
import { MapPin, Video, ArrowRight, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────
export interface EventCardData {
  /** URL-safe identifier used for the /events/:slug route */
  slug?: string;

  /** e.g. "AUG 09" */
  dateShort: string;

  /** ISO date string for the <time> datetime attribute */
  dateISO: string;

  /** e.g. "Community Q&A" */
  category: string;

  title: string;

  description: string;

  format: "Virtual" | "In-Person" | "Hybrid";

  location?: string;

  /** Optional time string, e.g. "6:00 PM IST" */
  time?: string;

  /** Optional duration string, e.g. "1 hour" */
  duration?: string;

  /** Optional short note shown on upcoming event cards, e.g. registration guidance. */
  note?: string;

  /** Optional image URL. */
  image?: string;

  /** Controls how the event image fits inside its media area. */
  imageFit?: "cover" | "contain";

  /** Optional Google Drive / external URL for session resources. */
  resourcesUrl?: string;

  /** Optional speakers, facilitators, or guests featured at this event. */
  people?: {
    name: string;
    role?: string;
    linkedin?: string;
    bio?: string;
  }[];

  /** Optional heading for the detail-page description section. */
  aboutLabel?: string;

  /** URL for the register / details link */
  href: string;
  /** Direct registration link when href leads to a separate details page. */
  registrationUrl?: string;
}
export interface EventCardProps {
  event: EventCardData;
  /**
   * "upcoming" — accent CTA labelled "Register"
   * "past"     — muted CTA labelled "View Details"
   */
  variant?: "upcoming" | "past";
  className?: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const FORMAT_ICON: Record<EventCardData["format"], React.ReactNode> = {
  Virtual:     <Video  size={12} strokeWidth={2} />,
  "In-Person": <MapPin size={12} strokeWidth={2} />,
  Hybrid:      <Video  size={12} strokeWidth={2} />,
};

// ─── EventCard ────────────────────────────────────────────────────────────────
/**
 * Reusable event card.
 *
 * variant="upcoming"  →  Register CTA (default)
 * variant="past"      →  View Details CTA, image shown if provided
 */
export default function EventCard({
  event,
  variant = "upcoming",
  className,
}: EventCardProps) {
  const [month, day] = event.dateShort.split(" ");
  const isPast = variant === "past";

  return (
    <article
      className={cn(
        "group flex flex-col",
        "rounded-2xl border border-hairline bg-white",
        "shadow-[0_2px_12px_-4px_rgba(27,42,82,0.07)]",
        "hover:shadow-[0_6px_28px_-6px_rgba(27,42,82,0.13)]",
        "hover:border-[var(--color-primary)]/20",
        "transition-all duration-200 overflow-hidden",
        className,
      )}
    >
      {/* Cover image with the date and category laid over it. The artwork is
          portrait, so it fills a landscape frame by cropping — no letterboxing
          against a blurred copy of itself. */}
      {event.image ? (
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-accent)]/40">
          <img
            src={event.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="size-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.04]"
          />

          {/* Scrim — keeps the overlaid pills readable over any photo */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-navy-deep/75 via-navy-deep/15 to-navy-deep/25"
          />

          <time
            dateTime={event.dateISO}
            className={cn(
              "absolute left-4 top-4 flex size-12 flex-col items-center justify-center",
              "rounded-xl bg-white/95 text-[var(--color-primary)] shadow-sm backdrop-blur-sm",
            )}
          >
            <span className="text-[9px] font-bold uppercase leading-none tracking-widest opacity-70">
              {month}
            </span>
            <span className="mt-0.5 text-lg font-bold leading-none">
              {day ?? month}
            </span>
          </time>

          <span
            className={cn(
              "absolute bottom-4 left-4 inline-flex items-center rounded-full",
              "border border-white/25 bg-white/15 px-2.5 py-1 backdrop-blur-md",
              "text-[10px] font-semibold uppercase tracking-[0.14em] text-white",
            )}
          >
            {event.category}
          </span>
        </div>
      ) : (
        /* No artwork — fall back to the date / category banner */
        <div
          className={cn(
            "flex items-center gap-3 px-5 py-4",
            "border-b border-hairline bg-[var(--color-background)]",
          )}
        >
          <time
            dateTime={event.dateISO}
            className={cn(
              "flex flex-col items-center justify-center w-11 h-11 rounded-xl flex-shrink-0",
              isPast
                ? "bg-[var(--color-secondary)]/15 text-[var(--color-secondary)]"
                : "bg-[var(--color-primary)] text-white",
            )}
          >
            <span className="text-[9px] font-bold tracking-widest uppercase leading-none opacity-70">
              {month}
            </span>
            <span className="text-lg font-bold leading-none mt-0.5">
              {day ?? month}
            </span>
          </time>

          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-0.5",
              "text-[10px] font-semibold tracking-[0.14em] uppercase",
              isPast
                ? "border-hairline bg-[var(--color-background)] text-[var(--color-secondary)]"
                : "border-[var(--color-accent)] bg-[var(--color-accent)]/60 text-[var(--color-primary)]",
            )}
          >
            {event.category}
          </span>
        </div>
      )}

      {/* Body */}
      <div className="flex flex-col flex-1 px-5 py-5 gap-3">
        <h3 className="text-base font-semibold leading-snug text-[var(--color-primary)]">
          {event.title}
        </h3>
        <p className="text-sm leading-6 text-[var(--color-secondary)] flex-1">
          {event.description}
        </p>

        {/* Meta row: format + optional time */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[var(--color-secondary)]">
          <span className="flex items-center gap-1.5">
            <span className="opacity-60">{FORMAT_ICON[event.format]}</span>
            {event.format}
            {event.location && (
              <>
                <span className="opacity-30 ml-1">·</span>
                <span className="opacity-70 ml-1">{event.location}</span>
              </>
            )}
          </span>
          {event.time && (
            <span className="flex items-center gap-1.5">
              <Clock size={11} strokeWidth={2} className="opacity-60" />
              {event.time}
            </span>
          )}
        </div>
      </div>

      {/* Footer CTA — "View Details" hidden until event detail pages are ready */}
      {!isPast && (
      <div className="flex flex-wrap items-center gap-2 px-5 pb-5">
        {event.href.startsWith("http") ? (
          <a
            href={event.href}
            target="_blank"
            rel="noreferrer noopener"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-5 py-2",
              "text-xs font-medium tracking-[-0.005em]",
              "active:scale-[0.98] transition-all duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30",
              "bg-[var(--color-primary)] text-white",
              "hover:bg-[var(--color-primary)]/90",
              "hover:shadow-[0_8px_20px_-8px_rgba(27,42,82,0.45)]",
            )}
          >
            Register
            <ArrowRight size={11} strokeWidth={2.4} />
          </a>
        ) : (
          <Link
            to={event.href}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-5 py-2",
              "text-xs font-medium tracking-[-0.005em]",
              "active:scale-[0.98] transition-all duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/30",
              "bg-[var(--color-primary)] text-white",
              "hover:bg-[var(--color-primary)]/90",
              "hover:shadow-[0_8px_20px_-8px_rgba(27,42,82,0.45)]",
            )}
          >
            Register
            <ArrowRight size={11} strokeWidth={2.4} />
          </Link>
        )}
      </div>
      )}
    </article>
  );
}
