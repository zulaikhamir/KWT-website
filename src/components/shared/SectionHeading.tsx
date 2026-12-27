import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  title: ReactNode;
  description?: ReactNode;
  className?: string;
  align?: "start" | "center";
  as?: "h1" | "h2";
  /** Light text for dark sections. */
  inverse?: boolean;
};

export default function SectionHeading({ title, description, className, align = "start", as = "h2", inverse = false }: SectionHeadingProps) {
  const Title = as;
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <Title className={cn(as === "h1" ? "display" : "heading", inverse && "!text-white")}>{title}</Title>
      {description && <p className={cn("lede mt-5", inverse && "!text-white/80")}>{description}</p>}
    </div>
  );
}
