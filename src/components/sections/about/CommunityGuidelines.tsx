import { Reveal } from "@/components/brand/motion";

const guidelines = [
  {
    title: "Respect everyone",
    body: "Challenge ideas, not people. Harassment, discrimination, and personal attacks are not welcome.",
  },
  {
    title: "No question is too basic",
    body: "Everyone is learning something. Ask questions freely, share what you know, and be willing to say, “I don’t know.”",
  },
  {
    title: "Keep it relevant",
    body: "Keep discussions focused on technology, careers, learning, and opportunities. No spam or unrelated promotion.",
  },
  {
    title: "Protect each other’s privacy",
    body: "Do not share another member’s contact details, messages, or personal information without their permission.",
  },
  {
    title: "Honor your commitments",
    body: "If you sign up for a session or take on a role, follow through. If plans change, let the organizers know.",
  },
  {
    title: "Speak up, privately",
    body: "If something feels wrong, contact KWT leadership directly. You do not have to handle it alone.",
  },
];

export default function CommunityGuidelines() {
  return (
    <section id="community-guidelines" aria-labelledby="guidelines-heading" className="mx-auto w-full max-w-6xl px-6 py-24 sm:py-36 lg:px-8">
      <Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-2 lg:items-end">
        <h2 id="guidelines-heading" className="heading max-w-[12ch]">How we look out for each other.</h2>
        <p className="lede max-w-[30rem]">Our community guidelines keep KWT welcoming, useful, and safe.</p>
      </Reveal>
      <ul className="mt-14 sm:mt-20">
        {guidelines.map((g) => (
          <Reveal as="li" key={g.title} className="grid gap-x-16 gap-y-2 border-t border-[var(--color-primary)]/12 py-7 lg:grid-cols-2 lg:py-8">
            <h3 className="text-[clamp(1.5rem,2.5vw,2.125rem)] font-semibold leading-[1.15] tracking-[-0.034em] text-[var(--color-primary)]">{g.title}</h3>
            <p className="max-w-[32rem] text-[1.0625rem] leading-relaxed text-[var(--color-secondary)] lg:pt-1.5">{g.body}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
