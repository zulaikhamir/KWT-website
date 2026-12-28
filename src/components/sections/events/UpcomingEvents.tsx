import { Link } from "react-router-dom";

import { Reveal } from "@/components/brand/motion";
import type { EventCardData } from "@/components/shared/EventCard";
import { ALL_EVENTS, isEventPast } from "@/data/events";

const part = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", options);

function countdown(iso: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(`${iso}T00:00:00`).getTime() - today.getTime()) / 86_400_000);
  return days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
}

/** The date, big enough to look through. */
function Upcoming({ event }: { event: EventCardData }) {
  const external = event.href.startsWith("http");
  const facts = [event.format, event.time, event.duration, event.location].filter(Boolean) as string[];
  return (
    <article className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[1.15fr_1fr]">
      <time dateTime={event.dateISO} className="block">
        <span className="flex items-baseline justify-between text-[clamp(1.25rem,2vw,1.625rem)] font-semibold tracking-[-0.03em] text-[var(--color-primary)]">
          <span>{part(event.dateISO, { weekday: "long" })}</span>
          <span>{part(event.dateISO, { month: "long", year: "numeric" })}</span>
        </span>
        <span
          className="-ml-[0.05em] block w-fit bg-[var(--color-primary)] bg-cover bg-[position:50%_72%] bg-clip-text pr-[0.05em] text-[clamp(13rem,37vw,29rem)] font-extrabold leading-[0.86] tracking-[-0.075em] text-transparent tabular-nums"
          style={event.image ? { backgroundImage: `linear-gradient(rgba(27,42,82,0.28), rgba(27,42,82,0.28)), url(${event.image})` } : undefined}
        >
          {part(event.dateISO, { day: "numeric" })}
        </span>
      </time>
      <div>
        <p className="text-[1.0625rem] font-medium text-pink-deep">{countdown(event.dateISO)}</p>
        <h3 className="mt-3 text-[clamp(2rem,3.6vw,3.125rem)] font-semibold leading-[1.04] tracking-[-0.038em] text-[var(--color-primary)]">{event.title}</h3>
        <p className="lede mt-5 max-w-[30rem]">{event.description}</p>
        <p className="mt-5 text-[1.0625rem] text-[var(--color-primary)]">{facts.join(", ")}</p>
        {event.note && <p className="mt-1 text-[1.0625rem] text-[var(--color-secondary)]">{event.note}</p>}
        <p className="mt-8">
          {external
            ? <a href={event.href} target="_blank" rel="noreferrer noopener" className="btn btn-solid">Register</a>
            : <Link to={event.href} className="btn btn-solid">Save my spot</Link>}
        </p>
      </div>
    </article>
  );
}

export default function UpcomingEvents() {
  const upcoming = ALL_EVENTS
    .filter((event) => !isEventPast(event.dateISO))
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));

  return (
    <section id="upcoming-events" aria-labelledby="upcoming-heading" className="mx-auto max-w-6xl px-6 py-24 sm:py-36 lg:px-8">
      <Reveal>
        <h2 id="upcoming-heading" className="heading">{upcoming.length ? "Up next." : "Something’s brewing."}</h2>
      </Reveal>
      {upcoming.length === 0 ? (
        <Reveal>
          <p className="lede mt-5 max-w-[32rem]">There is nothing on the calendar right now. We announce new sessions here first:</p>
          <p className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
            <a href="https://www.instagram.com/kashmiriwomenintech" target="_blank" rel="noreferrer noopener" className="link-arrow">Instagram</a>
            <a href="https://www.linkedin.com/company/kashmiri-women-in-tech" target="_blank" rel="noreferrer noopener" className="link-arrow">LinkedIn</a>
          </p>
        </Reveal>
      ) : (
        <ul className="mt-12 space-y-24 sm:mt-16">
          {upcoming.map((event) => <Reveal as="li" key={event.slug}><Upcoming event={event} /></Reveal>)}
        </ul>
      )}
    </section>
  );
}
