import { cn } from "@/lib/utils";
import CtaLink from "@/components/shared/CtaLink";
import KhatamStar from "@/components/brand/KhatamStar";
import { Reveal } from "@/components/brand/motion";

import noonChai from "@/assets/meetup/noon-chai-cup.webp";
import kahwa from "@/assets/meetup/kahwa-glass.webp";

/* ─── URLs ───────────────────────────────────────────────────────────────────── */

export const MEMBERSHIP_LEARN_URL = "https://tally.so/r/686aVB";
export const MEMBERSHIP_CONTRIBUTE_URL = "https://tally.so/r/9qjB64";

/** One cup to sit down with, one to pour for somebody else. */
const PATHS = [
  {
    heading: "Have a cup.",
    points: "Come to learn. Sessions and workshops, jobs and internships, and Kashmiri women studying and working across tech.",
    cta: "Join to learn",
    href: MEMBERSHIP_LEARN_URL,
    cup: noonChai,
    alt: "A flowered cup of pink noon chai with rose petals",
    solid: false,
  },
  {
    heading: "Pour one for someone.",
    points: "Come to give back. Mentor a woman a few steps behind you, speak, run a session, or open a door you know about.",
    cta: "Join to contribute",
    href: MEMBERSHIP_CONTRIBUTE_URL,
    cup: kahwa,
    alt: "A glass of kahwa on a saucer",
    solid: true,
  },
] as const;

const STEPS = [
  { title: "Tell us who you are", body: "Fill out the form and say how you’d like to get involved." },
  { title: "Hear back from us", body: "We review your application and send you the next steps." },
  { title: "Come on in", body: "Meet everyone, join a session, and make it yours." },
];

/** Two ways into the same membership, then what happens after you apply. */
export default function MembershipPathsSection() {
  return (
    <section id="membership-paths" aria-labelledby="membership-heading" className="mx-auto max-w-6xl px-6 py-24 sm:py-36 lg:px-8">
      <Reveal className="grid gap-x-16 gap-y-5 lg:grid-cols-2 lg:items-end">
        <h2 id="membership-heading" className="heading max-w-[12ch]">Free to join. Two ways in.</h2>
        <p className="lede max-w-[30rem]">Pick whichever feels right today. You can always do both, and you don’t need to work in tech already.</p>
      </Reveal>
      <div className="mt-16 grid gap-x-16 gap-y-20 sm:mt-24 md:grid-cols-2">
        {PATHS.map(({ heading, points, cta, href, cup, alt, solid }, i) => (
          <Reveal key={href} delay={i * 0.12}>
            <article className="group flex h-full flex-col items-start">
              <div className="flex h-60 w-full items-end sm:h-80">
                <img src={cup} alt={alt} loading="lazy" className="max-h-full max-w-full origin-bottom object-contain drop-shadow-[0_22px_18px_rgba(60,25,35,0.2)] transition-transform duration-700 ease-[var(--ease-silk)] group-hover:-rotate-3" />
              </div>
              <h3 className="mt-9 text-[clamp(2rem,3.9vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--color-primary)]">{heading}</h3>
              <p className="lede mt-4 mb-7 max-w-[26rem]">{points}</p>
              <CtaLink href={href} target="_blank" rel="noreferrer noopener" className={cn("mt-auto", !solid && "!bg-pink-deep hover:!bg-[#a3244e]")}>{cta}</CtaLink>
            </article>
          </Reveal>
        ))}
      </div>

      <div id="what-happens-next" className="mt-20 scroll-mt-24 sm:mt-28">
        <Reveal><h3 className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight tracking-[-0.036em] text-[var(--color-primary)]">What happens next</h3></Reveal>
        <ol className="relative mt-10 grid gap-x-12 gap-y-10 md:grid-cols-3">
          <span aria-hidden="true" className="absolute top-3 right-0 left-0 hidden h-0.5 rounded-full bg-pink/70 md:block" />
          <span aria-hidden="true" className="absolute top-3 bottom-10 left-[0.6875rem] w-0.5 rounded-full bg-pink/70 md:hidden" />
          {STEPS.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 0.12} className="relative pl-12 md:pt-12 md:pl-0">
              <span aria-hidden="true" className="absolute top-0 left-0 bg-white md:pr-3"><KhatamStar className="block size-6.5 text-[var(--color-primary)]" /></span>
              <h4 className="text-[1.5rem] font-semibold leading-tight tracking-[-0.03em] text-[var(--color-primary)]">{step.title}</h4>
              <p className="mt-2 max-w-[19rem] text-[1.0625rem] leading-relaxed text-[var(--color-secondary)]">{step.body}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
