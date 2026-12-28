import "@/components/meetup/meetup.css";

import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { MEETUP } from "@/data/meetup";
import { isEventPast } from "@/data/events";
import { Reveal } from "@/components/brand/motion";
import SnowCanvas from "@/components/meetup/SnowCanvas";
import Ticket from "@/components/meetup/Ticket";

import dalWinter from "@/assets/meetup/hero-dal-winter.webp";

/** The next time we're all in one place. Steps aside once the day has passed. */
export default function MeetupFeature() {
  return isEventPast(MEETUP.date) ? null : <Invitation />;
}

/** The ticket carries the date, place and spots, so the words don't repeat them. */
function Invitation() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-7%", "7%"]);
  const spin = useTransform(scrollYProgress, [0.1, 0.5], reduce ? [0, 0] : [-38, 0]);

  return (
    <section ref={ref} id="meetup" aria-labelledby="meetup-heading" className="relative isolate overflow-hidden bg-ink text-white">
      <motion.img src={dalWinter} alt="Boats on Dal Lake in winter, below snow-covered mountains" loading="lazy" style={{ y, scale: 1.16 }} className="absolute inset-0 -z-20 size-full object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[#0d1730]/55 [mask-image:linear-gradient(to_bottom,transparent,black_max(36svh,16rem))] lg:bg-transparent lg:bg-linear-to-r lg:from-[#0d1730]/85 lg:via-[#0d1730]/45 lg:to-[#0d1730]/10" />
      {/* Mist off the mountains: the white of the section above, thinning out. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[max(34svh,16rem)] bg-[linear-gradient(to_bottom,#fff_0%,rgb(255_255_255/0.88)_18%,rgb(255_255_255/0.58)_40%,rgb(255_255_255/0.24)_66%,rgb(255_255_255/0.06)_86%,rgb(255_255_255/0)_100%)]" />
      <SnowCanvas className="pointer-events-none absolute inset-0 -z-10 size-full" />

      <div className="mx-auto grid min-h-[118svh] max-w-6xl items-center gap-14 px-6 pt-64 pb-[26svh] lg:grid-cols-[1.1fr_auto] lg:px-8 lg:pt-[30svh]">
        <Reveal>
          <h2 id="meetup-heading" className="display max-w-[10ch] !text-white">Come and sit with us.</h2>
          <p className="lede mt-6 max-w-[25rem] !text-white/90">Short talks, a panel, and noon chai. In person, in Kashmir.</p>
          <Link to="/meetup" className="btn btn-light mt-9">Save my spot</Link>
        </Reveal>
        <motion.div style={{ rotateY: spin, transformPerspective: 1100 }} className="meetup !overflow-visible !bg-transparent justify-self-center lg:mr-10">
          <div className="rotate-[5deg] lg:scale-[1.12]"><Ticket /></div>
        </motion.div>
      </div>
    </section>
  );
}
