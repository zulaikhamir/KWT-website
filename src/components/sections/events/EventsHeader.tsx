import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

import type { EventCardData } from "@/components/shared/EventCard";
import { RiseText } from "@/components/brand/motion";
import { SILK } from "@/components/brand/easing";
import { ALL_EVENTS, isEventPast } from "@/data/events";

const byDate = [...ALL_EVENTS].sort((a, b) => a.dateISO.localeCompare(b.dateISO));
/** Repeat the events until the rim of the wheel is full. */
const TURNS = Math.max(1, Math.round(24 / byDate.length));
const SLOTS = TURNS * byDate.length;
const STEP = 360 / SLOTS;
/** The next event, or the latest one if nothing is coming up. */
const nextUp = byDate.findIndex((e) => !isEventPast(e.dateISO));
const START = nextUp < 0 ? byDate.length - 1 : nextUp;

const shortDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const pagePath = (e: EventCardData) => (e.href.startsWith("/") ? e.href : `/events/${e.slug}`);

/** Half-circle bites out of both sides, where the stub tears off. */
const notch = (y: string): React.CSSProperties => {
  const half = (x: string) => `radial-gradient(circle 9px at ${x} ${y}, transparent 8.5px, #000 9px)`;
  const mask = `${half("0")} left / 51% 100% no-repeat, ${half("100%")} right / 51% 100% no-repeat`;
  return { WebkitMask: mask, mask };
};

function EventTicket({ event, copy, onFocus }: { event: EventCardData; copy: boolean; onFocus: () => void }) {
  const past = isEventPast(event.dateISO);
  return (
    <Link
      to={pagePath(event)}
      draggable={false}
      onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) onFocus(); }}
      tabIndex={copy ? -1 : undefined}
      aria-hidden={copy || undefined}
      className="group block rounded-[1.25rem] drop-shadow-[0_18px_22px_rgba(120,30,60,0.24)] transition-transform duration-500 ease-[var(--ease-silk)] hover:-translate-y-4 focus-visible:-translate-y-4 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-primary)]"
    >
      <span className="block overflow-hidden rounded-t-[1.25rem] bg-white p-2.5 pb-4" style={notch("100%")}>
        <img src={event.image} alt="" draggable={false} className="aspect-[4/4.4] w-full rounded-[0.8rem] object-cover" />
      </span>
      <span className="block rounded-b-[1.25rem] bg-white px-4 pb-4" style={notch("0")}>
        <span aria-hidden="true" className="block border-t-2 border-dotted border-[var(--color-primary)]/25" />
        <span className="mt-3 flex items-center justify-between gap-2 text-[0.875rem]">
          <time dateTime={event.dateISO} className="text-[var(--color-secondary)]">{shortDate(event.dateISO)}</time>
          {!past && <span className="rounded-full bg-pink-deep px-2 py-0.5 font-medium text-white">Next</span>}
        </span>
        <span className="mt-1 line-clamp-2 min-h-[2.5em] text-[1.0625rem] font-semibold leading-[1.25] tracking-[-0.02em] text-[var(--color-primary)]">{event.title}</span>
      </span>
    </Link>
  );
}

/** Every KWT event on the rim of a big wheel. Drag it, or step through it. */
function Wheel() {
  const reduce = useReducedMotion();
  const rim = useRef<HTMLDivElement>(null);
  const [slot, setSlot] = useState(START);
  const turn = useMotionValue(-START * STEP - (reduce ? 0 : 50));
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 900], reduce ? [0, 0] : [0, -9]);
  const rotate = useTransform(() => turn.get() + drift.get());
  const moved = useRef(0);

  /** Steps from the ticket at the top to slot `i`, the short way round. */
  const away = (i: number) => {
    const d = (((i - slot) % SLOTS) + SLOTS) % SLOTS;
    return d > SLOTS / 2 ? d - SLOTS : d;
  };
  const goTo = (n: number) => {
    setSlot(n);
    animate(turn, -n * STEP, reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 17 });
  };
  useEffect(() => {
    const spin = animate(turn, -START * STEP, { duration: reduce ? 0 : 1.8, ease: SILK, delay: 0.1 });
    return () => spin.stop();
  }, [turn, reduce]);

  const current = byDate[((slot % byDate.length) + byDate.length) % byDate.length];

  const degrees = (px: number) => (px / (rim.current?.offsetHeight ?? 1000)) * (180 / Math.PI) * 2;
  return (
    <>
      <motion.div
        onPanStart={() => { turn.stop(); moved.current = 0; }}
        onPan={(_, info) => { turn.set(turn.get() + degrees(info.delta.x)); moved.current = Math.max(moved.current, Math.abs(info.offset.x)); }}
        onPanEnd={(_, info) => goTo(Math.round(-(turn.get() + degrees(info.velocity.x) * 0.16) / STEP))}
        onClickCapture={(e) => { if (moved.current > 8 && e.detail > 0) e.preventDefault(); }}
        onPointerDown={() => { moved.current = 0; }}
        className="relative mt-10 h-[27rem] cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[29rem]"
      >
        <motion.div
          ref={rim}
          style={{ rotate }}
          className="absolute top-0 left-1/2 size-[150rem] -translate-x-1/2 max-sm:size-[120rem]"
        >
          {Array.from({ length: SLOTS }, (_, i) => {
            const event = byDate[i % byDate.length];
            const copy = i >= byDate.length;
            return (
              <div key={i} className="pointer-events-none absolute inset-y-0 left-1/2 w-[13.5rem] -translate-x-1/2 sm:w-[16.5rem]" style={{ rotate: `${i * STEP}deg`, zIndex: SLOTS - Math.abs(away(i)) }}>
                <div className="pointer-events-auto">
                  <EventTicket event={event} copy={copy} onFocus={() => goTo(slot + away(i))} />
                </div>
              </div>
            );
          })}
        </motion.div>
      </motion.div>
      <div className="relative z-10 -mt-14 flex items-center justify-center gap-3 pb-10">
        {([[-1, "Previous event", ArrowLeft], [1, "Next event", ArrowRight]] as const).map(([by, label, Icon]) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            onClick={() => goTo(slot + by)}
            className="flex size-12 items-center justify-center rounded-full bg-[var(--color-primary)] text-white transition-colors duration-300 hover:bg-pink-deep focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--color-primary)]"
          >
            <Icon className="size-5" />
          </button>
        ))}
        <span aria-live="polite" className="sr-only">{current.title}</span>
      </div>
    </>
  );
}

export default function EventsHeader() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="events-heading" data-nav-over className="relative -mt-(--nav-height) overflow-hidden bg-[#f4b9c8] pt-[calc(var(--nav-height)+3rem)] text-[var(--color-primary)]">
      <div className="mx-auto max-w-6xl px-6 text-center lg:px-8">
        <RiseText id="events-heading" className="display mx-auto max-w-[17ch]" segments={["Come for the talk. Stay for the people."]} />
        <motion.p
          className="lede mx-auto mt-5 max-w-[44rem] text-balance !text-[var(--color-primary)]"
          initial={{ opacity: 0, y: reduce ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: SILK, delay: 0.5 }}
        >
          Workshops, talks, resume reviews, and Q&As with Kashmiri women in tech. Most happen online, so you can join
          from anywhere.
        </motion.p>
      </div>
      <Wheel />
    </section>
  );
}
