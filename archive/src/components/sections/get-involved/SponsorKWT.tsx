import CtaLink from "@/components/shared/CtaLink";
import { Reveal } from "@/components/brand/motion";
import { CONTACT_URL } from "./links";

import kahwaTray from "@/assets/kwt/kahwa-tray.webp";

export default function SponsorKWT() {
  return (
    <section id="sponsor-kwt" aria-labelledby="sponsor-heading" className="grid bg-white lg:min-h-svh lg:grid-cols-2">
      <img src={kahwaTray} alt="A brass tray of kahwa and sweets on patterned tiles" loading="lazy" className="aspect-square size-full object-cover lg:order-last lg:aspect-auto" />
      <div className="flex items-center px-6 py-20 sm:py-28 lg:justify-end lg:px-8">
        <Reveal className="w-full max-w-[32rem]">
          <h2 id="sponsor-heading" className="heading max-w-[11ch]">Help us set a bigger table.</h2>
          <p className="lede mt-6 max-w-[30rem]">
            Sponsorship helps us run community events, make learning resources, and build programs that create real
            opportunities for our members.
          </p>
          <p className="lede mt-4 max-w-[30rem]">
            Organisations and individuals are both welcome. Tell us what matters to you and we’ll work it out together.
          </p>
          <CtaLink href={CONTACT_URL} target="_blank" rel="noreferrer noopener" className="mt-8">Talk to us about sponsoring</CtaLink>
        </Reveal>
      </div>
    </section>
  );
}
