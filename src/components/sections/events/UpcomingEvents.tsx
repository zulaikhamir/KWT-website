import { ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

import { LUMA_CALENDAR_URL } from "@/config/site";
import { ALL_EVENTS, isEventPast } from "@/data/events";
import type { EventCardData } from "@/components/shared/EventCard";
import SectionWrapper from "@/components/shared/SectionWrapper";
import SectionHeading from "@/components/shared/SectionHeading";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const primaryLink =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90";

function CalendarLink({ label }: { label: string }) {
  return (
    <a
      href={LUMA_CALENDAR_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={primaryLink}
    >
      {label}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

function UpcomingEvent({ event }: { event: EventCardData }) {
  const external = event.href.startsWith("https://");
  const details = external ? (event.slug && `/events/${event.slug}`) : event.href;
  const registration = event.registrationUrl ?? (external ? event.href : undefined);

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-white md:flex-row">
      {event.image && (
        <div className="relative aspect-[2/1] md:aspect-auto md:w-1/3 md:shrink-0">
          <img
            src={event.image}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        </div>
      )}
      <div className="min-w-0 p-6 sm:p-9">
        <h3 className="text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
          {event.title}
        </h3>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-secondary">
          <time dateTime={event.dateISO} className="inline-flex items-center gap-2">
            <CalendarDays size={16} aria-hidden="true" />
            {dateFormat.format(new Date(event.dateISO))}
          </time>
          {event.time && (
            <span className="inline-flex items-center gap-2">
              <Clock size={16} aria-hidden="true" />
              {event.time}
            </span>
          )}
          <span className="inline-flex items-center gap-2">
            <MapPin size={16} aria-hidden="true" />
            {event.location && `${event.location} · `}
            {event.format === "In-Person" ? "In person" : event.format}
          </span>
        </div>
        <p className="mt-5 leading-7 text-secondary">{event.description}</p>
        {event.note && <p className="mt-2 text-sm font-medium text-primary">{event.note}</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {details && (
            <Link
              to={details}
              className="rounded-full border border-primary/25 px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/5"
            >
              View details
            </Link>
          )}
          {registration && (
            <a
              href={registration}
              target="_blank"
              rel="noopener noreferrer"
              className={primaryLink}
            >
              {registration.startsWith("https://luma.com/") ? "Register on Luma" : "Register"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}

export default function UpcomingEvents() {
  const upcoming = ALL_EVENTS
    .filter((event) => !isEventPast(event.dateISO))
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));

  return (
    <SectionWrapper id="upcoming-events" divided>
      <div className="flex flex-wrap items-center justify-between gap-6">
        <SectionHeading
          eyebrow="What's next"
          title="Upcoming events"
          description={upcoming.length ? "Join our workshops, conversations and community meetups." : undefined}
        />
        {upcoming.length > 0 && <CalendarLink label="Subscribe to our Luma calendar" />}
      </div>

      {upcoming.length > 0 ? (
        <ul className="mt-10 space-y-6">
          {upcoming.map((event) => (
            <UpcomingEvent key={event.slug ?? event.href} event={event} />
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-2xl border border-hairline bg-white px-6 py-12 text-center">
          <CalendarDays className="mx-auto mb-5 size-8 text-primary" aria-hidden="true" />
          <h3 className="text-2xl font-semibold tracking-tight text-primary">
            Be the first to know about our next event.
          </h3>
          <p className="mx-auto mt-3 mb-6 max-w-lg leading-7 text-secondary">
            Subscribe to our Luma calendar to stay updated on upcoming sessions, workshops and meetups.
          </p>
          <CalendarLink label="Follow KWT on Luma" />
        </div>
      )}
    </SectionWrapper>
  );
}
