import CtaLink from "@/components/shared/CtaLink";
import { Reveal } from "@/components/brand/motion";
import { MEMBERSHIP_CONTRIBUTE_URL } from "@/components/sections/get-involved/links";

import mic from "@/assets/meetup/mic.webp";

/** The people in the audience are the next people on stage. */
export default function HostOne() {
  return (
    <section aria-labelledby="host-heading" className="overflow-hidden bg-white">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 px-6 lg:grid-cols-[1.3fr_1fr] lg:px-8">
        <Reveal className="py-24 sm:py-36">
          <h2 id="host-heading" className="display max-w-[11ch]">The next talk could be yours.</h2>
          <p className="lede mt-6 max-w-[30rem]">
            If you’ve learned something the hard way, someone here wants to hear it. Speak, run a workshop, or mentor.
          </p>
          <CtaLink href={MEMBERSHIP_CONTRIBUTE_URL} target="_blank" rel="noreferrer noopener" className="mt-8">Share what you know</CtaLink>
        </Reveal>
        <Reveal delay={0.1} className="hidden justify-center self-end lg:flex">
          <img src={mic} alt="" loading="lazy" className="-mb-16 h-[34rem] w-auto rotate-[14deg] drop-shadow-[0_30px_30px_rgba(27,42,82,0.22)]" />
        </Reveal>
      </div>
    </section>
  );
}
