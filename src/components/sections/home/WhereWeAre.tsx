import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";
import { isEventPast } from "@/data/events";
import { MEETUP } from "@/data/meetup";
import { HOME_PLACE, MEMBER_PLACES, SAMPLE_PLACES, type MemberPlace } from "@/data/places";
import { Reveal } from "@/components/brand/motion";
import { SILK } from "@/components/brand/easing";

import world from "@/assets/home/world.webp";

const IS_SAMPLE = MEMBER_PLACES.length === 0;
const PLACES = IS_SAMPLE ? SAMPLE_PLACES : MEMBER_PLACES;

/** The map picture uses the Patterson projection, from 80°N to 57°S, with its left edge at 169°W. */
const WEST = -169;
const northing = (lat: number) => {
  const p = (lat * Math.PI) / 180;
  const q = p * p;
  return p * (1.0148 + q * q * (0.23185 + q * (-0.14499 + q * 0.02406)));
};
const TOP = northing(80);
const BOTTOM = northing(-57);
const onMap = ({ lat, lon }: MemberPlace) => ({
  left: `${((((lon - WEST) % 360) + 360) % 360) / 3.6}%`,
  top: `${((TOP - northing(lat)) / (TOP - BOTTOM)) * 100}%`,
});

/** Kashmir lights first, then the others, nearest to furthest. */
const fromHome = (p: MemberPlace) => Math.hypot(p.lat - HOME_PLACE.lat, p.lon - HOME_PLACE.lon);
const LIGHTS = [HOME_PLACE, ...[...PLACES].sort((a, b) => fromHome(a) - fromHome(b))];

/** The lights from the lake, seen from higher up. Waits for real places before it goes live. */
export default function WhereWeAre() {
  return IS_SAMPLE && !import.meta.env.DEV ? <Daybreak /> : <Map />;
}

/** Night comes down over the end of the meetup photo or, once that has gone, out of plain white. */
function Nightfall() {
  return isEventPast(MEETUP.date) ? (
    <div aria-hidden="true" className="h-[46svh] bg-[linear-gradient(to_bottom,#fff_0%,#dbe8f8_18%,#8fb0dc_42%,#46619a_66%,#1c2850_86%,#0f1833_100%)]" />
  ) : (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-full h-[22svh] bg-linear-to-t from-[#0f1833] via-[#0f1833]/55 via-40% to-[#0f1833]/0 lg:h-[30svh]" />
  );
}

/** Without the map, just the change of light between its neighbours. */
function Daybreak() {
  return isEventPast(MEETUP.date) ? (
    <div aria-hidden="true" className="h-[30svh] bg-linear-to-b from-white to-[#a9cff3]" />
  ) : (
    <div aria-hidden="true" className="relative z-10 h-[50svh] bg-[linear-gradient(to_bottom,#0f1833_0%,#2c3a6c_30%,#5672a8_60%,#8bb0de_84%,#a9cff3_100%)]"><Nightfall /></div>
  );
}

function Map() {
  return (
    <section
      id="where-we-are"
      aria-labelledby="where-heading"
      className="relative z-10 bg-[linear-gradient(to_bottom,#0f1833_0%,#131c3e_62%,#2c3a6c_74%,#5672a8_86%,#8bb0de_95%,#a9cff3_100%)] text-white"
    >
      <Nightfall />

      <Reveal className="relative z-10 px-6 pt-16 text-center lg:pt-20">
        <h2 id="where-heading" className="display mx-auto max-w-[14ch] !text-white">From Kashmir to wherever you are.</h2>
        <p className="lede mx-auto mt-5 max-w-[31rem] text-balance !text-white/90">
          Some of us never left the valley. Some of us are a long way from it. We find each other here.
        </p>
      </Reveal>

      <div className="mt-10 overflow-x-clip lg:mt-2">
        {/* On a phone the empty Pacific runs off the edges, so the rest can be bigger. */}
        <div className="relative left-[-10vw] w-[118vw] sm:left-0 sm:w-full">
          <img src={world} alt="" width={2560} height={1121} loading="lazy" className="block w-full [mask-image:linear-gradient(to_bottom,transparent,#000_16%)]" />
          <motion.ul aria-label="Where our members live" initial="off" whileInView="on" viewport={{ once: true, amount: 0.4 }} className="absolute inset-0">
            {LIGHTS.map((place, i) => <Light key={place.name} place={place} order={i} />)}
          </motion.ul>
        </div>
      </div>

      <p aria-hidden="true" className="mx-auto mt-6 max-w-[22rem] px-6 text-center text-[1.0625rem] leading-relaxed text-white sm:hidden">
        {LIGHTS.map((p) => p.name).join(", ")}
      </p>
      <div aria-hidden="true" className="h-[24svh]" />
    </section>
  );
}

function Light({ place, order }: { place: MemberPlace; order: number }) {
  const reduce = useReducedMotion();
  const home = place === HOME_PLACE;
  return (
    <motion.li
      style={onMap(place)}
      variants={{ off: { opacity: 0 }, on: { opacity: 1, transition: { duration: reduce ? 0 : 1.1, ease: SILK, delay: reduce || home ? 0 : 0.5 + order * 0.28 } } }}
      className="absolute size-0"
    >
      <span
        aria-hidden="true"
        style={{ animationDelay: `${order * -1.3}s` }}
        className={cn(
          "absolute -translate-1/2 animate-pulse rounded-full bg-[radial-gradient(circle,rgb(255_205_130/0.75)_0%,rgb(255_176_92/0.32)_28%,rgb(255_160_80/0)_70%)] [animation-duration:5s]",
          home ? "size-16 sm:size-32" : "size-9 sm:size-18",
        )}
      />
      <span aria-hidden="true" className={cn("absolute -translate-1/2 rounded-full bg-[#fff3d6] shadow-[0_0_10px_2px_rgb(255_200_120/0.9)]", home ? "size-2 sm:size-3" : "size-1 sm:size-2")} />
      <span
        className={cn(
          "absolute top-0 -translate-y-1/2 whitespace-nowrap font-medium [text-shadow:0_1px_10px_rgb(15_24_51/0.9)] max-sm:sr-only",
          place.side === "left" ? "right-4" : "left-4",
          home ? "text-[clamp(1.25rem,1.8vw,1.75rem)] tracking-[-0.02em]" : "text-[clamp(0.9375rem,1.15vw,1.125rem)]",
        )}
      >
        {place.name}
      </span>
    </motion.li>
  );
}
