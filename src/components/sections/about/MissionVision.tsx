import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

import { Reveal } from "@/components/brand/motion";
import night from "@/assets/lake/night.webp";

/** Mission and vision over the lake at night, where the home page story ends. */
export default function MissionVision() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);
  return (
    <section ref={ref} id="mission-vision" aria-label="Mission and vision" data-nav-over data-nav-light className="relative isolate overflow-hidden bg-ink text-white">
      <motion.img src={night} alt="" loading="lazy" style={{ y, scale: 1.14 }} className="absolute inset-0 -z-20 size-full object-cover object-bottom" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-b from-[#0b1230]/90 via-[#0b1230]/70 via-55% to-[#0b1230]/5" />
      <div className="mx-auto max-w-6xl px-6 pt-24 pb-[46svh] sm:pt-36 lg:px-8">
        <Reveal>
          <h2 className="text-[1.125rem] font-medium text-[#f4b9c8]">Our mission</h2>
          <p className="mt-5 max-w-[25ch] text-balance text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.038em]">
            To bring Kashmiri women in technology together to learn, share opportunities, and help each other move forward.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="mt-16 lg:ml-auto lg:w-[26rem]">
          <h2 className="text-[1.125rem] font-medium text-[#f4b9c8]">Our vision</h2>
          <p className="mt-4 text-[clamp(1.375rem,2vw,1.625rem)] font-medium leading-[1.3] tracking-[-0.022em]">
            A world where Kashmiri women in tech are connected, visible, and building what comes next.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
