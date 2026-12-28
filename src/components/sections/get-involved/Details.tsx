import { cn } from "@/lib/utils";
import { Reveal } from "@/components/brand/motion";
import { CONTACT_URL, MEMBERSHIP_CONTRIBUTE_URL, MEMBERSHIP_LEARN_URL, VOLUNTEER_URL } from "./links";

import samovar from "@/assets/kwt/samovar-white.webp";
import cup from "@/assets/meetup/noon-chai-cup.webp";
import laptop from "@/assets/meetup/laptop.webp";
import chairs from "@/assets/meetup/panel.webp";

type Detail = {
  id: string;
  title: string;
  body: string;
  cta: string;
  href: string;
  second?: { cta: string; href: string };
  img: string;
  size: string;
  rows: [name: string, text: string][];
};

/** Other pages link straight to these ids. */
const DETAILS: Detail[] = [
  {
    id: "join",
    title: "Join KWT",
    body: "Membership is free. Choose the path that fits you best. You can always do both.",
    cta: "Join to learn",
    href: MEMBERSHIP_LEARN_URL,
    second: { cta: "Join to contribute", href: MEMBERSHIP_CONTRIBUTE_URL },
    img: laptop,
    size: "w-44",
    rows: [
      ["Learn and connect", "Attend sessions, discover opportunities, and connect with Kashmiri women in tech."],
      ["Contribute", "Share your skills, mentor, speak, or help create opportunities for others."],
    ],
  },
  {
    id: "volunteer",
    title: "Volunteer with KWT",
    body: "KWT grows through the people who give their time, skills, and ideas. Roles are shared as they open. If none fits, fill out the form anyway and tell us what you’d like to do.",
    cta: "Volunteer with us",
    href: VOLUNTEER_URL,
    img: cup,
    size: "w-36",
    rows: [
      ["Event support", "Help plan and run sessions, coordinate with speakers, and support attendees."],
      ["Content and communications", "Create announcements, opportunity posts, social media content, and community updates."],
      ["Community support", "Welcome members, share resources, support discussions, and help improve the member experience."],
      ["Research and resources", "Find, organise, and share research, learning resources, and opportunities."],
    ],
  },
  {
    id: "partner-with-us",
    title: "Partner with us",
    body: "We work with companies, universities, researchers, and communities that want to create better opportunities for Kashmiri women in tech.",
    cta: "Start a conversation",
    href: CONTACT_URL,
    img: chairs,
    size: "w-60",
    rows: [
      ["Co-hosted events", "Bring workshops, talks, panels, and networking sessions to the KWT community."],
      ["Mentorship", "Connect our members with professionals who can offer guidance and help them navigate their careers."],
      ["Hiring and opportunities", "Share jobs, internships, projects, and research opportunities with our members."],
    ],
  },
  {
    id: "sponsor-kwt",
    title: "Sponsor KWT",
    body: "Organisations and individuals are both welcome. Get in touch, and we’ll explore how we can work together.",
    cta: "Talk to us about sponsoring",
    href: CONTACT_URL,
    img: samovar,
    size: "w-28 mix-blend-multiply",
    rows: [
      ["Community events", "Keep our sessions and meetups running."],
      ["Learning resources", "Help us create material members can come back to."],
      ["Programs", "Build programs that create real opportunities for our members."],
    ],
  },
];

const STEPS = [
  ["Reach out", "Tell us who you are and how you’d like to get involved."],
  ["We write back", "We review your request and get back to you with the next steps."],
  ["You’re in", "Join the community, share your skills, come to events, or start working with us."],
];

export default function Details() {
  return (
    <div className="mx-auto max-w-6xl px-6 pb-20 sm:pb-28 lg:px-8">
      {DETAILS.map((d) => (
        <section key={d.id} id={d.id} aria-labelledby={`${d.id}-heading`} className="scroll-mt-16 py-12 lg:py-16">
          <Reveal amount={0.1} className="grid gap-x-16 gap-y-8 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 id={`${d.id}-heading`} className="text-[clamp(1.875rem,3.2vw,2.75rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-[var(--color-primary)]">{d.title}</h2>
              <p className="mt-4 max-w-[26rem] text-pretty text-[1.0625rem] leading-relaxed text-[var(--color-secondary)]">{d.body}</p>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
                <a href={d.href} target="_blank" rel="noreferrer noopener" className="btn btn-solid">{d.cta}</a>
                {d.second && <a href={d.second.href} target="_blank" rel="noreferrer noopener" className="link-arrow">{d.second.cta}</a>}
              </div>
              <img src={d.img} alt="" loading="lazy" className={cn("mt-10 hidden lg:block", d.size)} />
            </div>
            <dl className="divide-y divide-[var(--color-primary)]/12 self-start">
              {d.rows.map(([name, text]) => (
                <div key={name} className="grid gap-x-8 gap-y-1 py-5 first:pt-1 sm:grid-cols-[13rem_1fr]">
                  <dt className="text-[1.125rem] font-semibold leading-snug tracking-[-0.02em] text-[var(--color-primary)]">{name}</dt>
                  <dd className="text-pretty text-[1rem] leading-relaxed text-[var(--color-secondary)]">{text}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </section>
      ))}

      <section id="what-happens-next" aria-labelledby="next-heading" className="pt-12 lg:pt-16">
        <Reveal amount={0.1}>
          <h2 id="next-heading" className="text-[clamp(1.875rem,3.2vw,2.75rem)] font-semibold leading-[1.06] tracking-[-0.032em] text-[var(--color-primary)]">What happens next</h2>
          <ol className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-3">
            {STEPS.map(([name, text]) => (
              <li key={name} className="border-t-2 border-pink pt-5">
                <h3 className="text-[1.25rem] font-semibold tracking-[-0.02em] text-[var(--color-primary)]">{name}</h3>
                <p className="mt-1.5 max-w-[20rem] text-pretty text-[1rem] leading-relaxed text-[var(--color-secondary)]">{text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>
    </div>
  );
}
