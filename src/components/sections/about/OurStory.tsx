import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";

import { cn } from "@/lib/utils";
import { KWT_STATS } from "@/data/stats";
import { ALL_EVENTS, isEventPast } from "@/data/events";
import { ANNOUNCEMENTS } from "@/data/announcements";
import { MEETUP } from "@/data/meetup";
import { Reveal } from "@/components/brand/motion";
import KhatamStar from "@/components/brand/KhatamStar";

type Moment = { label: string; href?: string };
type Day = { date: string; moments: Moment[]; next?: boolean };

const fmt = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/** Every session so far, the milestone, and what comes next, a day at a time. */
function buildStory(): Day[] {
  const days = new Map<string, Day>();
  const add = (date: string, moment: Moment, next = false) => {
    const day = days.get(date) ?? { date, moments: [], next };
    day.moments.push(moment);
    days.set(date, day);
  };
  for (const e of ALL_EVENTS) if (isEventPast(e.dateISO)) add(e.dateISO, { label: e.title, href: `/events/${e.slug}` });
  const milestone = ANNOUNCEMENTS.find((a) => a.tag === "Milestone");
  if (milestone) add(milestone.dateISO, { label: milestone.title.trim() });
  if (!isEventPast(MEETUP.date)) add(MEETUP.date, { label: `We meet in person, in ${MEETUP.region}`, href: "/meetup" }, true);
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function Thread({ days }: { days: Day[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.7"] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return (
    <ol ref={ref} className="relative space-y-12 pl-12 sm:pl-16">
      <span aria-hidden="true" className="absolute top-3 bottom-6 left-[0.6875rem] w-0.5 rounded-full bg-[var(--color-primary)]/10" />
      <motion.span aria-hidden="true" style={{ scaleY: reduce ? 1 : drawn }} className="absolute top-3 bottom-6 left-[0.6875rem] w-0.5 origin-top rounded-full bg-pink" />
      {days.map((d) => (
        <li key={d.date} className="relative">
          <KhatamStar className={cn("absolute top-0.5 -left-12 size-6 sm:-left-16", d.next ? "text-pink-deep" : "text-[var(--color-primary)]")} />
          <time dateTime={d.date} className="text-[1.0625rem] text-[var(--color-secondary)]">{fmt(d.date)}</time>
          {d.moments.map((m) => (
            <p key={m.label} className={cn("mt-1.5 text-[clamp(1.375rem,2.1vw,1.75rem)] font-semibold leading-[1.2] tracking-[-0.03em]", d.next ? "text-pink-deep" : "text-[var(--color-primary)]")}>
              {m.href
                ? <Link to={m.href} className="rounded-sm decoration-2 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pink">{m.label}</Link>
                : m.label}
            </p>
          ))}
        </li>
      ))}
    </ol>
  );
}

export default function OurStory() {
  const members = KWT_STATS.find((s) => s.icon === "members")!;
  const countries = KWT_STATS.find((s) => s.icon === "countries")!;
  return (
    <section id="our-story" aria-labelledby="story-heading" className="mx-auto max-w-6xl px-6 pt-20 pb-28 sm:pt-32 sm:pb-44 lg:px-8">
      <Reveal>
        <h2 id="story-heading" className="max-w-[22ch] text-balance text-[clamp(2.25rem,5.4vw,4.5rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-[var(--color-primary)]">
          It began with a simple idea: we should be able to find one another.
        </h2>
      </Reveal>
      <div className="mt-16 grid gap-x-20 gap-y-20 sm:mt-24 lg:grid-cols-2">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="lede max-w-[30rem]">
            Good opportunities, conversations, and connections should not depend on where you are. So we made a place to
            ask questions, share what we find, and learn from someone a little further ahead. And eventually, give back.
          </p>
          <p className="lede mt-5 max-w-[30rem] !text-[var(--color-primary)]">
            What started small is now {members.value} students, engineers, researchers, and professionals across {countries.value} countries.
          </p>
        </Reveal>
        <div>
          <h3 className="sr-only">The story so far</h3>
          <Thread days={buildStory()} />
        </div>
      </div>
    </section>
  );
}
