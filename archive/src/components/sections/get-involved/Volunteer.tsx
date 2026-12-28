import CtaLink from "@/components/shared/CtaLink";
import { Reveal } from "@/components/brand/motion";
import { VOLUNTEER_URL } from "./links";

import chaiTable from "@/assets/kwt/noon-chai-table.webp";

const areas = [
  { title: "Events", body: "Help plan and run sessions, coordinate with speakers, and support attendees." },
  { title: "Content", body: "Create announcements, opportunity posts, social media, and community updates." },
  { title: "Community", body: "Welcome members, share resources, and keep discussions going." },
  { title: "Research", body: "Find, organise, and share research, learning resources, and opportunities." },
];

export default function Volunteer() {
  return (
    <section id="volunteer" aria-labelledby="volunteer-heading" className="bg-[#ffeaf1]">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-6 py-24 sm:py-36 lg:grid-cols-[0.85fr_1fr] lg:px-8">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <img src={chaiTable} alt="Two cups of noon chai with bread and biscuits on a wooden tray" loading="lazy" className="aspect-[4/3] w-full rounded-[1.75rem] object-cover lg:aspect-[4/5]" />
        </Reveal>
        <div>
          <Reveal>
            <h2 id="volunteer-heading" className="heading max-w-[12ch]">Someone has to pour the chai.</h2>
            <p className="lede mt-5 max-w-[32rem]">KWT grows through people who give their time, skills, and ideas. These are the places we need hands.</p>
          </Reveal>
          <ul className="mt-12">
            {areas.map(({ title, body }) => (
              <Reveal as="li" key={title} className="grid gap-x-8 gap-y-1.5 border-t border-[var(--color-primary)]/12 py-6 sm:grid-cols-[11rem_1fr]">
                <h3 className="text-[1.625rem] font-semibold leading-tight tracking-[-0.034em] text-[var(--color-primary)]">{title}</h3>
                <p className="max-w-md text-[1.0625rem] leading-relaxed text-[var(--color-secondary)]">{body}</p>
              </Reveal>
            ))}
          </ul>
          <Reveal className="border-t border-[var(--color-primary)]/12 pt-8">
            <p className="max-w-[32rem] text-[1.0625rem] leading-relaxed text-[var(--color-secondary)]">
              We share roles as they open. Don’t see one that fits? Fill out the form anyway and tell us what you’d like to do.
            </p>
            <CtaLink href={VOLUNTEER_URL} target="_blank" rel="noreferrer noopener" className="mt-7">Volunteer</CtaLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
