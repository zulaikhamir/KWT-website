import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/brand/motion";
import { GALLERY_IMAGES, isEventPast } from "@/data/events";
import { MEETUP } from "@/data/meetup";

import noonChai from "@/assets/kwt/noon-chai.webp";
import dalWinter from "@/assets/meetup/hero-dal-winter.webp";
import kahwaTray from "@/assets/kwt/kahwa-tray.webp";

/** Placeholders while there are no photos: film that hasn't come up yet. */
const FILM = [
  { src: dalWinter, caption: "the lake", className: "-rotate-7 sm:translate-y-6" },
  { src: noonChai, caption: "the chai", className: "z-10 rotate-2 sm:-translate-y-3" },
  { src: kahwaTray, caption: "the company", className: "rotate-9 sm:translate-y-8 max-sm:hidden" },
];

function Developing() {
  const past = isEventPast(MEETUP.date);
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-x-10 gap-y-16 px-6 py-24 sm:py-36 lg:grid-cols-[1fr_1.15fr] lg:px-8">
      <Reveal>
        <h2 id="gallery-heading" className="heading max-w-[11ch] !text-white">The first album is still developing.</h2>
        <p className="lede mt-5 max-w-[26rem] !text-white/85">
          {past ? `Photos from the ${MEETUP.name} are on their way.` : `It opens after the ${MEETUP.name} on ${MEETUP.dateLong}. You could be in it.`}
        </p>
        {!past && <Link to="/meetup" className="btn btn-light mt-8">See the meetup</Link>}
      </Reveal>
      <Reveal delay={0.1} className="flex justify-center">
        {FILM.map((f) => (
          <div key={f.caption} aria-hidden="true" className={cn("group -mx-3 w-44 shrink-0 bg-[#fbf8f4] p-3 pb-4 shadow-[0_24px_40px_-12px_rgba(0,0,0,0.6)] sm:-mx-4 sm:w-52", f.className)}>
            <div className="aspect-[1/1.08] overflow-hidden bg-[#1d2233]">
              <img src={f.src} alt="" loading="lazy" className="size-full object-cover opacity-25 blur-[3px] saturate-50 transition-[opacity,filter] duration-[2500ms] group-hover:opacity-90 group-hover:blur-none group-hover:saturate-100" />
            </div>
            <p className="mt-3 text-center text-[0.9375rem] font-medium text-[var(--color-primary)]/75">{f.caption}</p>
          </div>
        ))}
      </Reveal>
    </div>
  );
}

function Album() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24 sm:py-36 lg:px-8">
      <h2 id="gallery-heading" className="heading !text-white">Moments from KWT.</h2>
      <div className="mt-14 columns-2 gap-4 lg:columns-3">
        {GALLERY_IMAGES.map((img) => (
          <img
            key={img.src}
            src={img.src}
            alt={img.alt}
            loading="lazy"
            style={img.aspect ? { aspectRatio: img.aspect } : undefined}
            className="mb-4 w-full break-inside-avoid rounded-[1.5rem] object-cover"
          />
        ))}
      </div>
    </div>
  );
}

export default function EventGallery() {
  return (
    <section id="gallery" aria-labelledby="gallery-heading" data-nav-over data-nav-light className="overflow-hidden bg-ink text-white">
      {GALLERY_IMAGES.length === 0 ? <Developing /> : <Album />}
    </section>
  );
}
