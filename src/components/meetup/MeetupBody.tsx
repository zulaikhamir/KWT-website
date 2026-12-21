/**
 * The visible /meetup page. Loaded lazily from pages/Meetup.tsx so its code,
 * fonts and framer-motion stay out of the bundle every other page downloads.
 */
import "./meetup.css";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  GET_INVOLVED,
  MEDIA_CREDITS,
  MEETUP,
  MEETUP_FAQ,
  MEETUP_IMAGES,
  MEETUP_LINKS,
  PLAN,
  RIBBON,
  WHO_FOR,
} from "@/data/meetup";
import kwtMarkLight from "@/assets/images/footer-logo.webp";
import kwtMarkDark from "@/assets/images/header-logo.webp";
import SnowCanvas from "./SnowCanvas";
import Ticket from "./Ticket";

const EASE = [0.22, 1, 0.36, 1] as const;

// ─── Small pieces ────────────────────────────────────────────────────────────

function FadeUp({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li";
}) {
  const reduceMotion = useReducedMotion();
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}

function PrimaryButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="m-btn">
      {children}
      <span className="m-btn-arrow">
        <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
      </span>
    </a>
  );
}

/** Accent word inside a heading — colour, not italics. */
function Accent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("text-[var(--m-rose)]", className)}>{children}</span>
  );
}

// ─── Nav ─────────────────────────────────────────────────────────────────────

function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-500",
        scrolled
          ? "border-[var(--m-rule)] bg-white/90 text-[var(--m-ink)] backdrop-blur-xl"
          : "border-transparent text-white",
      )}
    >
      <nav
        aria-label="Meetup"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8"
      >
        <Link
          to="/"
          aria-label="Kashmiri Women in Tech — home"
          className="transition-opacity hover:opacity-80"
        >
          <img
            src={scrolled ? kwtMarkDark : kwtMarkLight}
            alt=""
            className="h-5 w-auto"
          />
        </Link>
        <a href={MEETUP_LINKS.register} target="_blank" rel="noopener noreferrer" className="m-link text-sm">
          Request to join on Luma
          <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
        </a>
      </nav>
    </header>
  );
}

// ─── Hero ────────────────────────────────────────────────────────────────────

function Hero() {
  const reduceMotion = useReducedMotion();
  const enter = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 1, delay, ease: EASE },
        };

  return (
    <section
      aria-labelledby="meetup-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[var(--m-ink)]"
    >
      <img
        src={MEETUP_IMAGES.heroDalWinter}
        alt="Shikaras crossing a still Dal Lake beneath snow-covered mountains"
        fetchPriority="high"
        className="m-drift absolute inset-0 -z-20 h-full w-full object-cover object-[50%_35%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(21_24_29/0.6)_0%,rgb(21_24_29/0.25)_35%,rgb(21_24_29/0.5)_65%,rgb(21_24_29/0.88)_100%)]"
      />
      <SnowCanvas />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end px-4 pt-28 pb-10 sm:px-8 sm:pb-12">
        <div className="grid items-end gap-12 lg:grid-cols-[1fr_auto]">
          <div>
            <motion.p
              {...enter(0.1)}
              className="m-mono inline-flex items-center rounded-md bg-black/35 px-3 py-1.5 !text-[0.8125rem] !tracking-[0.08em] !normal-case text-white backdrop-blur-md"
            >
              <span className="text-[var(--m-blush)]">&gt;</span>
              {" hello, kashmir"}
              <span aria-hidden="true" className="m-cursor" />
            </motion.p>

            <motion.h1
              {...enter(0.25)}
              id="meetup-title"
              className="m-display mt-6 text-white"
            >
              The coldest month.
              <br />
              The <Accent className="text-[var(--m-blush)]">
                warmest
              </Accent>{" "}
              room.
            </motion.h1>

            <motion.p
              {...enter(0.45)}
              className="mt-7 max-w-md text-lg leading-relaxed text-white/85"
            >
              Our first in-person meetup in {MEETUP.city}, Kashmir. Join us for
              kahwa, short talks and a panel. Free with host approval.
            </motion.p>

            <motion.div
              {...enter(0.6)}
              className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            >
              <PrimaryButton href={MEETUP_LINKS.register}>
                Request to join on Luma
              </PrimaryButton>
              <a
                href={MEETUP_LINKS.partner} target="_blank" rel="noopener noreferrer"
                className="m-link text-[0.9375rem] text-white"
              >
                Partner with us
              </a>
            </motion.div>
          </div>

          <motion.div
            className="hidden lg:block"
            initial={reduceMotion ? false : { opacity: 0, y: 60, rotate: 9 }}
            animate={{ opacity: 1, y: 0, rotate: 4 }}
            transition={{ duration: 1.3, delay: 0.7, ease: EASE }}
          >
            <Ticket />
          </motion.div>
        </div>

        <motion.dl
          {...enter(0.75)}
          className="mt-14 grid grid-cols-2 gap-4 border-t border-white/20 sm:grid-cols-4 pt-5"
        >
          {[
            ["When", MEETUP.dateShort],
            ["Time", MEETUP.time],
            ["Where", MEETUP.venue ?? `${MEETUP.city} · venue TBA`],
            ["Spots", MEETUP.capacity],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="m-mono text-white/60">{k}</dt>
              <dd className="mt-1.5 text-sm text-white sm:text-[0.9375rem]">
                {v}
              </dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}

// ─── Who it's for ────────────────────────────────────────────────────────────

/** Sticker colourways (ink, blush, lavender, white) and tilts, cycled. */
const STICKER_STYLES = [
  "bg-[var(--m-ink)] text-white",
  "bg-[var(--m-blush)] text-[var(--m-ink)]",
  "bg-[var(--m-lavender)] text-[var(--m-ink)]",
  "bg-white text-[var(--m-ink)] ring-1 ring-[var(--m-rule)]",
];
const STICKER_TILTS = [-3, 2, -1.5, 3, -2.5, 1.5, -1];

/** Roles the terminal types out, one after another. */
const JOIN_AS = [
  "student",
  "engineer",
  "researcher",
  "founder",
  "designer",
  "partner",
  "just curious",
];

/** Types and deletes each word in turn; under reduced motion, shows the first. */
function useTypedWords(words: string[]) {
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState({ i: 0, n: 0, deleting: false });

  useEffect(() => {
    if (reduceMotion) return;
    const word = words[state.i];
    let delay = state.deleting ? 40 : 85;
    if (!state.deleting && state.n === word.length) delay = 1500;
    if (state.deleting && state.n === 0) delay = 350;
    const t = setTimeout(() => {
      setState((st) => {
        const w = words[st.i];
        if (!st.deleting && st.n < w.length) return { ...st, n: st.n + 1 };
        if (!st.deleting) return { ...st, deleting: true };
        if (st.n > 0) return { ...st, n: st.n - 1 };
        return { i: (st.i + 1) % words.length, n: 0, deleting: false };
      });
    }, delay);
    return () => clearTimeout(t);
  }, [state, reduceMotion, words]);

  return reduceMotion ? words[0] : words[state.i].slice(0, state.n);
}

function WhoItsFor() {
  return (
    <section
      aria-labelledby="who-title"
      className="bg-white px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[1fr_1.05fr] md:gap-20">
        <FadeUp>
          <h2 id="who-title" className="m-h2">
            Come as <Accent>you are.</Accent>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-[var(--m-stone)]">
            A small room of Kashmiri women in tech and the people who back them.
            First-year student or founder, you belong here. No job title needed.
          </p>
          <ul className="mt-9 flex flex-wrap gap-x-2.5 gap-y-3.5">
            {WHO_FOR.map((who, i) => (
              <li
                key={who}
                className={cn(
                  "m-sticker",
                  STICKER_STYLES[i % STICKER_STYLES.length],
                )}
                style={
                  {
                    "--tilt": `${STICKER_TILTS[i % STICKER_TILTS.length]}deg`,
                  } as React.CSSProperties
                }
              >
                {who}
              </li>
            ))}
          </ul>
        </FadeUp>

        <FadeUp delay={0.1}>
          <Terminal />
        </FadeUp>
      </div>
    </section>
  );
}

/** A tiny terminal that types out who's welcome — the techie wink in "Come as you are". */
function Terminal() {
  const role = useTypedWords(JOIN_AS);
  return (
    <div className="m-term rounded-2xl bg-[var(--m-ink)] p-5 text-[0.8125rem] leading-7 text-white/85 shadow-[0_24px_40px_-24px_rgba(21,24,29,0.5)] sm:p-7 sm:text-sm sm:leading-8">
      <div className="mb-4 flex items-center gap-1.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-[var(--m-rose)]" />
        <span className="size-2.5 rounded-full bg-[var(--m-blush)]" />
        <span className="size-2.5 rounded-full bg-[var(--m-lavender)]" />
        <span className="ml-3 text-xs text-white/40">~/kwt/meetup</span>
      </div>
      <p className="sr-only">
        Everyone in STEM is welcome: students, engineers, researchers, founders
        and partners.
      </p>
      <div aria-hidden="true">
        <p>
          <span className="text-[var(--m-blush)]">$</span> kwt join --as{" "}
          <span className="text-[var(--m-lavender)]">&quot;{role}&quot;</span>
          <span className="m-cursor" />
        </p>
        <p className="text-white/50">› checking requirements…</p>
        <p className="text-white/50">› job title: not required</p>
        <p className="text-white/50">› students: very welcome</p>
        <p>
          <span className="text-[var(--m-blush)]">✓</span> ready to request a spot
        </p>
      </div>
    </div>
  );
}

// ─── Ribbon ──────────────────────────────────────────────────────────────────

function Ribbon() {
  const words = [...RIBBON, ...RIBBON];
  return (
    <div aria-hidden="true" className="overflow-hidden bg-white py-6">
      <div className="-mx-4 -rotate-2 bg-[var(--m-rose)] py-3.5">
        <div className="m-marquee flex w-max items-center">
          {words.map((w, i) => (
            <span
              key={i}
              className="flex items-center text-[clamp(1.125rem,2vw,1.5rem)] tracking-[-0.01em] whitespace-nowrap text-white"
            >
              <span className="px-5">{w}</span>
              <img
                src={MEETUP_IMAGES.chinarLeaf}
                alt=""
                className="w-6 brightness-0 invert"
              />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Shared section header (Alif-style index rule) ──────────────────────────

function SectionHead({
  index,
  label,
  meta,
  dark,
}: {
  index: string;
  label: string;
  meta?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4 border-b pb-4",
        dark ? "border-white/15" : "m-rule",
      )}
    >
      <p className={cn("m-mono", dark ? "text-white" : "text-[var(--m-ink)]")}>
        <span className="text-[var(--m-rose)]">[{index}]</span>
        {"  "}
        {label}
      </p>
      {meta && (
        <p
          className={cn(
            "m-term text-xs",
            dark ? "text-white/50" : "text-[var(--m-stone)]",
          )}
        >
          {meta}
        </p>
      )}
    </div>
  );
}

// ─── Agenda ──────────────────────────────────────────────────────────────────

/** Cut-outs that sit beside their moment in the day, keyed by plan index. */
type Art = { src: string; className: string };

/**
 * One object per moment of the day. The first image in
 * each list sets the size; any others are tucked around it.
 */
const AGENDA_ART: Record<number, Art[]> = {
  0: [{ src: MEETUP_IMAGES.kahwaGlass, className: "w-14 md:w-24" }],
  1: [{ src: MEETUP_IMAGES.laptop, className: "w-28 rotate-[-4deg] md:w-44" }],
  2: [{ src: MEETUP_IMAGES.mic, className: "w-6 rotate-[28deg] md:w-9" }],
  3: [{ src: MEETUP_IMAGES.panel, className: "w-48 md:w-72" }],
  // background keyed out; a soft radial fade hides the shaded corner
  4: [
    {
      src: MEETUP_IMAGES.networking,
      className:
        "w-56 [mask-image:radial-gradient(ellipse_at_45%_55%,#000_50%,transparent_75%)] md:w-96",
    },
  ],
  5: [
    { src: MEETUP_IMAGES.noonChaiCup, className: "w-28 rotate-[4deg] md:w-40" },
  ],
  6: [{ src: MEETUP_IMAGES.chinarLeaf, className: "m-leaf w-14 md:w-20" }],
};

function Agenda() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      aria-labelledby="plan-title"
      className="overflow-hidden bg-white px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHead index="01" label="The plan" meta={MEETUP.dateLong} />

        <FadeUp className="mt-14 text-center">
          <h2 id="plan-title" className="m-h2">
            How the day <Accent>goes.</Accent>
          </h2>
          <p className="mx-auto mt-4 max-w-sm text-[var(--m-stone)]">
            Two cups of tea, a few good talks, and plenty of time to talk.
          </p>
        </FadeUp>

        <ol ref={listRef} className="relative mt-16 md:mt-20">
          {/* the thread: grey track, rose fill that follows your scroll */}
          <span
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-[7px] w-px bg-[var(--m-rule-solid)] md:left-1/2"
          />
          <motion.span
            aria-hidden="true"
            style={{ scaleY: reduceMotion ? 1 : fill }}
            className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-[var(--m-rose)] md:left-1/2"
          />

          {PLAN.map((item, i) => {
            const right = i % 2 === 1;
            const art = AGENDA_ART[i];
            return (
              <li
                key={item.title}
                className="relative grid pb-12 pl-10 last:pb-0 md:grid-cols-2 md:gap-28 md:pb-16 md:pl-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-2 left-0 size-[15px] rounded-full border-2 bg-white md:left-1/2 md:-translate-x-1/2",
                    item.warm
                      ? "border-[var(--m-rose)] bg-[var(--m-blush)]"
                      : "border-[var(--m-rose)]",
                  )}
                />
                <FadeUp className={cn(right ? "md:order-2" : "md:text-right")}>
                  <span className="m-mono text-[var(--m-rose)]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-[clamp(1.5rem,2.6vw,2.125rem)] leading-tight tracking-[-0.015em]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[var(--m-stone)]">{item.note}</p>
                </FadeUp>
                <div
                  className={cn(
                    "mt-5 flex md:mt-0 md:items-center",
                    right ? "md:order-1 md:justify-end" : "md:justify-start",
                  )}
                >
                  {art && (
                    <motion.div
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, scale: 0.85, rotate: -6 }
                      }
                      whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{ duration: 0.9, ease: EASE }}
                      className={cn(
                        "relative md:-my-10",
                        // no shadow on the faded networking image
                        !art[0].className.includes("mask-image") &&
                          "drop-shadow-[0_18px_16px_rgba(21,24,29,0.16)]",
                      )}
                    >
                      {art.map((a) => (
                        <img
                          key={a.src}
                          src={a.src}
                          alt=""
                          loading="lazy"
                          className={a.className}
                        />
                      ))}
                    </motion.div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ─── Speakers ────────────────────────────────────────────────────────────────

/** Speaker placeholders while the lineup comes together — one photo, three crops. */
const SPEAKER_CROPS = [
  "object-[50%_20%]",
  "object-[50%_55%] [transform:scaleX(-1)]",
  "object-[50%_90%]",
];

function Speakers() {
  return (
    <section
      aria-labelledby="speakers-title"
      className="bg-white px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead index="02" label="Speakers" meta="3–5 talks · 1 panel" />

        <div className="mt-14 grid gap-6 md:grid-cols-2 md:items-end">
          <FadeUp>
            <h2 id="speakers-title" className="m-h2">
              Who you&rsquo;ll <Accent>hear from.</Accent>
            </h2>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className="max-w-md text-lg leading-relaxed text-[var(--m-stone)] md:ml-auto">
              Women building in tech, sharing what they&rsquo;ve learned,
              honestly. We&rsquo;re building the lineup now.
            </p>
          </FadeUp>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {SPEAKER_CROPS.map((crop, i) => (
            <FadeUp
              as="li"
              key={crop}
              delay={i * 0.06}
              className="group flex flex-col"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--m-ivory-deep)]">
                <img
                  src={MEETUP_IMAGES.speakerMic}
                  alt=""
                  loading="lazy"
                  className={cn(
                    "absolute inset-0 size-full object-cover transition-[scale] duration-700 group-hover:scale-[1.04]",
                    crop,
                  )}
                />
              </div>
              <p className="mt-4 text-lg tracking-[-0.01em]">
                Speaker {String(i + 1).padStart(2, "0")}
              </p>
              <p className="m-mono mt-1 text-[var(--m-stone)]">
                Announcing soon
              </p>
            </FadeUp>
          ))}

          <FadeUp as="li" delay={0.18}>
            <a href={MEETUP_LINKS.speak} className="group flex h-full flex-col">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[var(--m-rose)]">
                <p className="absolute top-4 left-4 text-[clamp(1.375rem,2.2vw,1.875rem)] sm:top-6 sm:left-6 leading-[1.05] tracking-[-0.015em] text-white">
                  Could
                  <br />
                  be you.
                </p>
                <img
                  src={MEETUP_IMAGES.fawnLily}
                  alt=""
                  loading="lazy"
                  className="absolute -right-3 -bottom-2 w-[78%] transition-transform duration-500 group-hover:-translate-y-1.5"
                />
              </div>
              <p className="mt-4 inline-flex items-center gap-1.5 text-lg tracking-[-0.01em]">
                Apply to speak
                <ArrowUpRight
                  size={16}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </p>
              <p className="m-mono mt-1 text-[var(--m-stone)]">
                Applications open
              </p>
            </a>
          </FadeUp>
        </ul>
      </div>
    </section>
  );
}

// ─── Get involved ────────────────────────────────────────────────────────────

/**
 * Cut-out of tea being poured, no frame. The source photo crops the pot at
 * its right edge, so the figure bleeds to the viewport's right edge (the
 * section clips the overflow) and the pot reads as coming in from off-page.
 */
function InvolvedPhoto() {
  return (
    <figure className="-mr-4 ml-auto w-[min(19rem,85%)] sm:-mr-8 md:mr-[min(-2rem,calc((72rem_-_100vw)/2))] md:w-[min(21rem,100%)]">
      <img
        src={MEETUP_IMAGES.teaPour}
        alt="Tea being poured from a glass pot into a tulip glass"
        loading="lazy"
        className="w-full drop-shadow-[0_24px_28px_rgb(21_24_29/0.22)]"
      />
    </figure>
  );
}

function Involved() {
  return (
    <section
      aria-labelledby="involved-title"
      className="overflow-hidden bg-white px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead index="03" label="Get involved" meta="all hands welcome" />

        <div className="mt-14 grid items-center gap-14 md:grid-cols-[1.1fr_1fr] md:gap-20">
          <div>
            <FadeUp>
              <h2 id="involved-title" className="m-h2">
                Want to <Accent>help?</Accent>
              </h2>
              <p className="mt-4 max-w-md text-pretty text-[var(--m-stone)]">
                However you&rsquo;d like to show up, there&rsquo;s a place for
                you.
              </p>
            </FadeUp>

            <ul className="m-rule mt-10 border-t">
              {GET_INVOLVED.map((g, i) => (
                <li key={g.title} className="m-rule border-b">
                  <FadeUp delay={i * 0.06}>
                    <a
                      href={g.href}
                      {...(g.href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
                      className="group flex items-center justify-between gap-6 py-6"
                    >
                      <div>
                        <h3 className="text-[clamp(1.5rem,2.6vw,2rem)] leading-tight tracking-[-0.015em] transition-colors group-hover:text-[var(--m-rose)]">
                          {g.title}
                        </h3>
                        <p className="mt-1.5 text-[var(--m-stone)]">{g.line}</p>
                      </div>
                      <span className="m-rule grid size-12 shrink-0 place-items-center rounded-full border transition-colors duration-300 group-hover:border-[var(--m-rose)] group-hover:bg-[var(--m-rose)] group-hover:text-white">
                        <ArrowUpRight
                          size={18}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="transition-transform duration-300 group-hover:rotate-45"
                        />
                      </span>
                    </a>
                  </FadeUp>
                </li>
              ))}
            </ul>
          </div>

          <FadeUp delay={0.1}>
            <InvolvedPhoto />
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="m-rule border-b">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="group flex w-full items-center justify-between gap-6 py-6 text-left"
        >
          <span className="text-[clamp(1.25rem,2vw,1.5rem)] leading-snug tracking-[-0.015em] transition-colors group-hover:text-[var(--m-rose)]">
            {q}
          </span>
          <span
            className={cn(
              "m-rule grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-300",
              open
                ? "border-[var(--m-rose)] bg-[var(--m-rose)] text-white"
                : "group-hover:border-[var(--m-rose)]",
            )}
          >
            <Plus
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className={cn(
                "transition-transform duration-300",
                open && "rotate-45",
              )}
            />
          </span>
        </button>
      </h3>
      <div
        className={cn(
          "grid transition-[grid-template-rows] duration-400 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <p className="overflow-hidden text-[var(--m-stone)]">
          <span className="block max-w-xl pr-16 pb-7 leading-relaxed">{a}</span>
        </p>
      </div>
    </li>
  );
}

function Faq() {
  return (
    <section
      aria-labelledby="faq-title"
      className="overflow-hidden bg-white px-4 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHead index="04" label="FAQ" />

        <div className="mt-14 grid gap-14 md:grid-cols-[1fr_1.25fr] md:gap-20">
          <div>
            <FadeUp className="md:sticky md:top-28">
              <h2 id="faq-title" className="m-h2">
                Quick <Accent>answers.</Accent>
              </h2>
              <p className="mt-4 max-w-sm text-[var(--m-stone)]">
                Anything else? Write to us at{" "}
                <a
                  href={MEETUP_LINKS.contact}
                  className="m-link text-[var(--m-ink)]"
                >
                  {MEETUP_LINKS.contactEmail}
                </a>
              </p>
            </FadeUp>
          </div>

          <FadeUp delay={0.1}>
            <ul>
              {MEETUP_FAQ.map((f) => (
                <FaqItem key={f.q} q={f.q} a={f.a} />
              ))}
            </ul>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── Closing ─────────────────────────────────────────────────────────────────

/** Zabarwan-style ridge that closes the page. */
function MountainRidge() {
  return (
    <svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 -z-10 h-24 w-full sm:h-36"
    >
      <path
        fill="#20252d"
        d="M0 150 L70 118 L120 132 L190 84 L250 112 L330 62 L400 104 L470 78 L540 120 L610 70 L690 44 L760 92 L830 66 L910 108 L990 58 L1060 96 L1130 72 L1210 116 L1290 80 L1370 110 L1440 92 L1440 220 L0 220 Z"
      />
      <path
        fill="var(--m-ink)"
        d="M0 182 L90 150 L150 166 L230 128 L300 152 L380 116 L450 148 L520 134 L600 162 L680 120 L740 140 L820 110 L900 150 L980 124 L1050 156 L1130 130 L1200 160 L1280 136 L1360 158 L1440 140 L1440 220 L0 220 Z"
      />
    </svg>
  );
}

function Closing() {
  return (
    <section
      aria-labelledby="closing-title"
      className="relative isolate overflow-hidden bg-[var(--m-ink)] px-4 pt-32 sm:px-8 sm:pt-40"
    >
      {/* Houseboat on Dal at golden hour, kept low so the type stays readable */}
      <img
        src={MEETUP_IMAGES.houseboat}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_60%] opacity-50"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,var(--m-ink)_0%,rgb(21_24_29/0.55)_40%,rgb(21_24_29/0.75)_100%)]"
      />
      <SnowCanvas className="-z-10" />

      {/* giant outlined date behind everything */}
      <p
        aria-hidden="true"
        className="m-outline-light pointer-events-none absolute top-16 left-1/2 -z-10 -translate-x-1/2 text-[28vw] leading-none font-medium tracking-[-0.03em] whitespace-nowrap select-none"
      >
        {MEETUP.dateStamp}
      </p>

      {/* one real chinar leaf, drifting */}
      <img
        src={MEETUP_IMAGES.chinarLeaf}
        alt=""
        aria-hidden="true"
        className="m-leaf pointer-events-none absolute top-24 left-[6%] hidden w-16 opacity-90 md:block"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 pb-40 sm:pb-52 lg:grid-cols-[1fr_auto]">
        <FadeUp>
          <p className="m-mono text-white/70">{MEETUP.dateLong} · {MEETUP.time}</p>
          <h2 id="closing-title" className="m-display mt-6 text-white">
            See you{" "}
            <Accent className="text-[var(--m-blush)]">in {MEETUP.city}.</Accent>
          </h2>
          <p className="mt-7 max-w-md text-lg leading-relaxed text-white/80">
            Come for the talks, stay for the noon chai, leave with people
            you&rsquo;ll text next week.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <PrimaryButton href={MEETUP_LINKS.register}>
              Request to join on Luma
            </PrimaryButton>
            <a
              href={MEETUP_LINKS.partner} target="_blank" rel="noopener noreferrer"
              className="m-link text-[0.9375rem] text-white"
            >
              Partner with us
            </a>
          </div>
        </FadeUp>
        <FadeUp delay={0.15} className="flex justify-center lg:block">
          <div className="-rotate-[4deg]">
            <Ticket />
          </div>
        </FadeUp>
      </div>

      <MountainRidge />

      {/* CC BY-SA photos need attribution; with no footer, it lives here. */}
      <p className="m-mono absolute inset-x-0 bottom-4 px-4 text-center !text-[0.625rem] !normal-case !tracking-[0.04em] text-white/45">
        Hero photo via Wikimedia Commons:{" "}
        {MEDIA_CREDITS.map((c, i) => (
          <span key={c.source}>
            {i > 0 && " · "}
            <a
              href={c.source}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-2 hover:text-white/80 hover:underline"
            >
              {c.author}
            </a>
          </span>
        ))}{" "}
        ·{" "}
        <a
          href={MEDIA_CREDITS[0].licenseUrl}
          target="_blank"
          rel="noreferrer"
          className="underline-offset-2 hover:text-white/80 hover:underline"
        >
          {MEDIA_CREDITS[0].license}
        </a>
      </p>
    </section>
  );
}

export default function MeetupBody() {
  return (
    <div className="meetup min-h-screen">
      <Nav />
      <main>
        <Hero />
        <WhoItsFor />
        <Ribbon />
        <Agenda />
        <Speakers />
        <Involved />
        <Faq />
        <Closing />
      </main>
    </div>
  );
}
