import SectionWrapper from "@/components/shared/SectionWrapper";
import SectionHeading from "@/components/shared/SectionHeading";
import { Reveal } from "@/components/brand/motion";

const steps = [
  {
    title: "Reach out",
    body: "Tell us who you are and how you'd like to get involved.",
  },
  {
    title: "Connect with KWT",
    body: "We'll review your request and get back to you with the next steps.",
  },
  {
    title: "Get involved",
    body: "Join the community, contribute your skills, attend events, or explore ways to work with KWT.",
  },
];

export default function WhatHappensNext() {
  return (
    <SectionWrapper id="what-happens-next">
      <Reveal>
        <SectionHeading title="What happens next?" description="Wherever you start, we'll help you find the right next step." />
      </Reveal>
      <ol className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-3">
        {steps.map((step, i) => (
          <Reveal as="li" key={step.title} delay={i * 0.1}>
            <h3 className="text-[1.625rem] font-semibold leading-tight tracking-[-0.03em] text-[var(--color-primary)]">
              <span className="text-pink-deep">{i + 1}.</span> {step.title}
            </h3>
            <p className="mt-2 max-w-xs text-[1.0625rem] leading-relaxed text-[var(--color-secondary)]">{step.body}</p>
          </Reveal>
        ))}
      </ol>
    </SectionWrapper>
  );
}
