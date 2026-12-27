import type { ReactNode } from "react";

import { RiseText } from "@/components/brand/motion";

type PageIntroProps = {
  title: string;
  description?: ReactNode;
};

/** Shared introduction for simple inner pages (Wall of Gratitude…). */
export default function PageIntro({ title, description }: PageIntroProps) {
  return (
    <section aria-labelledby="page-intro-title" className="mx-auto max-w-6xl px-6 pt-16 pb-10 sm:pt-24 sm:pb-14 lg:px-8">
      <RiseText id="page-intro-title" as="h1" segments={[title]} className="display max-w-[16ch]" />
      {description && <p className="lede mt-6 max-w-2xl">{description}</p>}
    </section>
  );
}
