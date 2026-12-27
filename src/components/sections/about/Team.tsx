import { useState } from "react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/brand/motion";
import KhatamStar from "@/components/brand/KhatamStar";
import { TEAM, type TeamMember } from "@/data/team";

function Portrait({ member }: { member: TeamMember }) {
  const [failed, setFailed] = useState(false);
  const initials = member.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-[#f4b9c8]">
      {!member.image || failed ? (
        <div aria-hidden="true" className="flex aspect-[4/5] items-center justify-center text-[4rem] font-semibold tracking-[-0.04em] text-[var(--color-primary)]">{initials}</div>
      ) : (
        <img src={member.image} alt={member.name} loading="lazy" onError={() => setFailed(true)} className="aspect-[4/5] w-full object-cover object-[50%_20%]" />
      )}
    </div>
  );
}

/** The last place in the row is left open. */
function OpenPlace() {
  return (
    <Link to="/get-involved#volunteer" className="group block rounded-[1.75rem] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-pink">
      <span className="flex aspect-[4/5] items-center justify-center rounded-[1.75rem] bg-[#ffeaf1] transition-colors duration-500 group-hover:bg-[#f4b9c8]">
        <KhatamStar outline className="size-[52%] text-pink-deep transition-transform duration-700 ease-[var(--ease-silk)] group-hover:rotate-45 [&_polygon]:[stroke-dasharray:0.9_0.7] [&_polygon]:[stroke-width:0.3]" />
      </span>
      <span className="mt-5 block text-[1.375rem] font-semibold tracking-[-0.025em] text-[var(--color-primary)]">Maybe you</span>
      <span className="mt-2 block max-w-[22rem] text-[1rem] leading-relaxed text-[var(--color-secondary)]">
        We open volunteer and contributor roles from time to time. Tell us what you’d like to do.
      </span>
      <span className="link-arrow mt-3">Volunteer</span>
    </Link>
  );
}

export default function Team() {
  return (
    <section id="team" aria-labelledby="team-heading" className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-28 lg:px-8">
      <Reveal><h2 id="team-heading" className="heading max-w-[14ch]">The women building KWT.</h2></Reveal>
      <ul className={cn("mt-14 grid gap-x-5 gap-y-14 sm:grid-cols-2 lg:grid-cols-4", TEAM.length % 4 !== 3 && "lg:grid-cols-3")}>
        {TEAM.map((m, i) => (
          <Reveal as="li" key={m.name} delay={(i % 4) * 0.08}>
            <Portrait member={m} />
            <h3 className="mt-5 text-[1.375rem] font-semibold tracking-[-0.025em] text-[var(--color-primary)]">{m.name}</h3>
            <p className="mt-0.5 text-[1.0625rem] text-pink-deep">{m.role}</p>
            <p className="mt-3 max-w-[22rem] text-[1rem] leading-relaxed text-[var(--color-secondary)]">{m.note ?? m.bio?.join(" ")}</p>
            {m.linkedinUrl && (
              <a href={m.linkedinUrl} target="_blank" rel="noreferrer noopener" aria-label={`${m.name} on LinkedIn`} className="link-arrow mt-3">LinkedIn</a>
            )}
          </Reveal>
        ))}
        <Reveal as="li" delay={(TEAM.length % 4) * 0.08}><OpenPlace /></Reveal>
      </ul>
    </section>
  );
}
