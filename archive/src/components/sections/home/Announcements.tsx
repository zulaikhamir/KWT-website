import { Link } from "react-router-dom";

import { getLatestAnnouncements, type Announcement } from "@/data/announcements";
import { Reveal } from "@/components/brand/motion";

const date = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

function Cta({ cta }: { cta: NonNullable<Announcement["cta"]> }) {
  return cta.href.startsWith("http") ? (
    <a href={cta.href} target="_blank" rel="noreferrer noopener" className="link-arrow">{cta.label}</a>
  ) : (
    <Link to={cta.href} className="link-arrow">{cta.label}</Link>
  );
}

/** Latest news, newest first. Edit src/data/announcements.ts. */
export default function Announcements() {
  const items = getLatestAnnouncements(3);
  if (items.length === 0) return null;

  return (
    <section id="announcements" aria-labelledby="news-heading" className="bg-white pb-24 sm:pb-36">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-8 px-6 lg:grid-cols-[1fr_2fr] lg:px-8">
        <h2 id="news-heading" className="text-[1.75rem] font-semibold tracking-[-0.03em] text-[var(--color-primary)]">Lately</h2>
        <ul className="divide-y divide-hairline">
          {items.map((a) => (
            <Reveal as="li" key={a.id} className="grid gap-x-8 gap-y-1 py-7 first:pt-0 sm:grid-cols-[8rem_1fr]">
              <time dateTime={a.dateISO} className="pt-0.5 text-[1rem] text-[var(--color-secondary)]">{date(a.dateISO)}</time>
              <div>
                <h3 className="text-[1.25rem] font-semibold leading-snug tracking-[-0.02em] text-[var(--color-primary)]">{a.title.trim()}</h3>
                {a.body && <p className="mt-1.5 max-w-[36rem] text-[1rem] leading-relaxed text-[var(--color-secondary)]">{a.body}</p>}
                {a.cta && <p className="mt-3"><Cta cta={a.cta} /></p>}
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
