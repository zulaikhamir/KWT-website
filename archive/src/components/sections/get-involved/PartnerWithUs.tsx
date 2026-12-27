import CtaLink from "@/components/shared/CtaLink";
import { Reveal } from "@/components/brand/motion";
import { CONTACT_URL } from "./links";

import chairs from "@/assets/kwt/panel-stage.webp";

const partnerships = [
  { title: "Host with us", body: "Bring a workshop, talk, panel, or networking session to the KWT community." },
  { title: "Mentor our members", body: "Connect them with professionals who can share experience and help them find their way." },
  { title: "Open a door", body: "Share jobs, internships, projects, and research opportunities with the women here." },
];

export default function PartnerWithUs() {
  return (
    <section id="partner-with-us" aria-labelledby="partner-heading" data-nav-over data-nav-light className="bg-ink text-white">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-36 lg:px-8">
        <div className="grid items-center gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.1fr]">
          <Reveal>
            <h2 id="partner-heading" className="heading !text-white">The other chair is yours.</h2>
            <p className="lede mt-6 max-w-[28rem] !text-white/85">
              We work with companies, universities, researchers, and communities that want better opportunities for
              Kashmiri women in tech.
            </p>
            <CtaLink href={CONTACT_URL} target="_blank" rel="noreferrer noopener" variant="light" className="mt-8">Start a conversation</CtaLink>
          </Reveal>
          <Reveal delay={0.1}>
            <img src={chairs} alt="Two armchairs facing each other under studio lights" loading="lazy" className="aspect-[4/3] w-full rounded-[1.75rem] object-cover object-[50%_70%] lg:aspect-square" />
          </Reveal>
        </div>
        <ul className="mt-20 grid gap-x-12 gap-y-10 sm:grid-cols-3">
          {partnerships.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 0.08}>
              <h3 className="text-[1.5rem] font-semibold leading-tight tracking-[-0.03em]">{p.title}</h3>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-white/75">{p.body}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
