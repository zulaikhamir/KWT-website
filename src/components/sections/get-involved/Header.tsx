import { cn } from "@/lib/utils";
import { RiseText } from "@/components/brand/motion";

import ghatTall from "@/assets/get-involved/ghat-tall.webp";
import ghat from "@/assets/get-involved/ghat.webp";

/** In the order the boats are moored, with where each one floats in the tall picture and then the wide one. */
const BOATS = [
  { name: "Join", href: "#join", at: "left-[5%] w-[40%] bottom-[82vw] h-[44vw] md:left-[6%] md:w-[19.5%]" },
  { name: "Volunteer", href: "#volunteer", at: "left-[55%] w-[34%] bottom-[82vw] h-[44vw] md:left-[30%] md:w-[16.5%]" },
  { name: "Partner", href: "#partner-with-us", at: "left-[5%] w-[44%] bottom-[22vw] h-[59vw] md:left-[54.5%] md:w-[17%]" },
  { name: "Sponsor", href: "#sponsor-kwt", at: "left-[54%] w-[42%] bottom-[22vw] h-[59vw] md:left-[74.5%] md:w-[19.5%]" },
];

/**
 * Four empty shikaras, one for each way in. The picture is a still of the home
 * page's lake, and the names on the clouds are part of it. The water thins
 * into the white of the page like morning mist, from `--mist` up. Each
 * boat, cloud and all, is a link to its details further down.
 */
const MIST =
  "linear-gradient(to top, transparent, rgb(0 0 0 / 0.05) calc(var(--mist) * 0.16), rgb(0 0 0 / 0.2) calc(var(--mist) * 0.34), rgb(0 0 0 / 0.5) calc(var(--mist) * 0.56), rgb(0 0 0 / 0.82) calc(var(--mist) * 0.8), black var(--mist))";

export default function Header() {
  return (
    <section id="membership-paths" aria-labelledby="involved-heading" data-nav-over className="relative -mt-(--nav-height)">
      <div className="absolute inset-x-0 top-0 z-10 px-6 pt-[calc(var(--nav-height)+3.5rem)] text-center md:pt-[calc(var(--nav-height)+clamp(3rem,6vw,6rem))]">
        <RiseText id="involved-heading" className="display md:text-[clamp(2.5rem,5.6vw,5.25rem)]" segments={["Come aboard."]} />
        <p className="lede mx-auto mt-3 max-w-[20rem] text-balance !text-[var(--color-primary)]/85 md:max-w-none lg:mt-4">
          Join, volunteer, partner, or sponsor. Whichever boat you pick, we’re all heading the same way.
        </p>
      </div>
      <picture>
        <source media="(min-width: 48rem)" srcSet={ghat} width={2520} height={1855} />
        <img
          src={ghatTall}
          alt="Four empty shikaras moored side by side on Dal Lake at dawn. The clouds above them read Join, Volunteer, Partner and Sponsor."
          width={1170}
          height={2985}
          fetchPriority="high"
          style={{ maskImage: MIST, WebkitMaskImage: MIST }}
          className="block h-auto w-full object-cover object-bottom [--mist:24vw] md:[--mist:12vw] lg:h-[min(73.6vw,calc(max(78svh,29.5vw+19.5rem)+8.4vw))]"
        />
      </picture>

      <ul>
        {BOATS.map((b) => (
          <li key={b.name}>
            <a href={b.href} className={cn("absolute rounded-[2rem] focus-visible:outline-3 focus-visible:outline-pink md:bottom-[11vw] md:h-[24.5vw]", b.at)}>
              <span className="sr-only">{b.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
