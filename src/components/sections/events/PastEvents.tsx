import { useState } from "react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/brand/motion";
import { ALL_EVENTS, isEventPast } from "@/data/events";

const fmt = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** What you missed, as an index: point at a row and its picture comes up. */
export default function PastEvents() {
  const [active, setActive] = useState(0);
  const past = ALL_EVENTS
    .filter((e) => isEventPast(e.dateISO))
    .reverse() // two on the same day: the later one first, like the rest
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  if (past.length === 0) return null;

  return (
    <section id="past-events" aria-labelledby="past-heading" className="mx-auto max-w-6xl px-6 pb-28 sm:pb-40 lg:px-8">
      <Reveal><h2 id="past-heading" className="heading">What you missed.</h2></Reveal>
      <div className="mt-12 grid gap-x-16 sm:mt-16 lg:grid-cols-[1fr_21rem]">
        <ul onPointerLeave={() => setActive(0)}>
          {past.map((e, i) => (
            <li key={e.slug} className="border-t border-[var(--color-primary)]/12 last:border-b">
              <Link
                to={`/events/${e.slug}`}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[5rem_1fr] items-center gap-x-5 rounded-sm py-6 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pink sm:grid-cols-[6.5rem_1fr] sm:gap-x-8 lg:grid-cols-[8rem_1fr]"
              >
                <img src={e.image} alt="" loading="lazy" className="aspect-square w-full rounded-2xl object-cover lg:hidden" />
                <time dateTime={e.dateISO} className="hidden text-[1.0625rem] text-[var(--color-secondary)] lg:block">{fmt(e.dateISO)}</time>
                <span className="transition-transform duration-500 ease-[var(--ease-silk)] lg:group-hover:translate-x-3 lg:group-focus-visible:translate-x-3">
                  <time dateTime={e.dateISO} className="block text-[0.9375rem] text-[var(--color-secondary)] lg:hidden">{fmt(e.dateISO)}</time>
                  <span className="mt-0.5 block text-[clamp(1.25rem,2.6vw,2.125rem)] font-semibold leading-[1.12] tracking-[-0.034em] text-[var(--color-primary)] transition-colors duration-300 group-hover:text-pink-deep lg:mt-0">{e.title}</span>
                  {!!e.people?.length && (
                    <span className="mt-1.5 block text-[1rem] text-[var(--color-secondary)]">{e.people.map((p) => p.name).join(" and ")}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="hidden lg:block">
          <div className="sticky top-32 aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-[#f4b9c8]">
            {past.map((e, i) => (
              <img key={e.slug} src={e.image} alt="" loading="lazy" className={cn("absolute inset-0 size-full object-cover transition-[opacity,scale] duration-700 ease-[var(--ease-silk)]", i === active ? "scale-100 opacity-100" : "scale-110 opacity-0")} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
