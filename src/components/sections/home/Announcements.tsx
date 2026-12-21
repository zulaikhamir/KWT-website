import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  ChevronDown,
  Megaphone,
  Sparkles,
  TrendingUp,
  X,
} from "lucide-react";

import {
  getLatestAnnouncements,
  type Announcement,
  type AnnouncementTag,
} from "@/data/announcements";

const TAG_ICON: Record<AnnouncementTag, typeof Megaphone> = {
  New: Sparkles,
  Event: CalendarDays,
  Recap: Megaphone,
  Milestone: TrendingUp,
  Opportunity: Briefcase,
};

const linkStyle =
  "mt-4 inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-sm font-medium transition-colors hover:border-white/70 hover:bg-white/10";

function AnnouncementItem({ item }: { item: Announcement }) {
  const { tag, title, body, cta } = item;
  const Icon = TAG_ICON[tag];

  return (
    <article className="flex flex-col items-start">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-white/70">
        <Icon size={15} aria-hidden="true" />
        {tag}
      </span>
      <h3 className="mt-3 text-xl font-semibold tracking-tight">{title}</h3>
      {body && <p className="mt-2 flex-1 text-sm leading-6 text-white/75">{body}</p>}
      {cta && (cta.href.startsWith("/") ? (
        <Link to={cta.href} className={linkStyle}>
          {cta.label}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      ) : (
        <a
          href={cta.href}
          target={cta.href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className={linkStyle}
        >
          {cta.label}
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      ))}
    </article>
  );
}

const gridStyle =
  "grid gap-6 max-md:divide-y max-md:divide-white/15 max-md:[&>article:not(:last-child)]:pb-6 md:grid-cols-2 md:gap-12 md:[&>article+article]:border-l md:[&>article+article]:border-white/15 md:[&>article+article]:pl-12";

export default function Announcements() {
  const [dismissed, setDismissed] = useState(false);
  const announcements = getLatestAnnouncements();
  if (dismissed || announcements.length === 0) return null;

  return (
    <section id="announcements" aria-labelledby="updates-title" className="bg-navy-deep text-white">
      <div className="relative mx-auto max-w-6xl px-6 py-9 lg:px-8">
        <h2 id="updates-title" className="sr-only">KWT announcements</h2>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcements"
          className="absolute top-4 right-4 rounded-full p-2 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X size={18} aria-hidden="true" />
        </button>
        <div className={gridStyle}>
          {announcements.slice(0, 2).map((item) => (
            <AnnouncementItem key={item.id} item={item} />
          ))}
        </div>
        {announcements.length > 2 && (
          <details className="group mt-7 border-t border-white/15 pt-5">
            <summary className="flex w-fit cursor-pointer list-none items-center gap-2 text-sm font-medium text-white/75 hover:text-white [&::-webkit-details-marker]:hidden">
              More community updates
              <ChevronDown size={16} aria-hidden="true" className="group-open:rotate-180" />
            </summary>
            <div className={`mt-6 ${gridStyle}`}>
              {announcements.slice(2).map((item) => (
                <AnnouncementItem key={item.id} item={item} />
              ))}
            </div>
          </details>
        )}
      </div>
    </section>
  );
}
