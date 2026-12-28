import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionWrapperProps = {
  children: ReactNode;
  id?: string;
  className?: string;
  tone?: "default" | "surface";
};

export default function SectionWrapper({
  children,
  id,
  className,
  tone = "default",
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      // clip, not hidden, so sticky descendants aren't trapped in a scroll container
      className={cn("w-full overflow-x-clip", tone === "surface" && "bg-[var(--color-bg-surface)]")}
    >
      <div className={cn("mx-auto max-w-6xl px-6 py-20 sm:py-32 lg:px-8", className)}>
        {children}
      </div>
    </section>
  );
}
