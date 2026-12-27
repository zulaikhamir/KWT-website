import { cn } from "@/lib/utils";

type CtaLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: string;
  variant?: "solid" | "light";
};

export default function CtaLink({ href, children, variant = "solid", className, ...anchorProps }: CtaLinkProps) {
  return (
    <a href={href} className={cn("btn", variant === "solid" ? "btn-solid" : "btn-light", className)} {...anchorProps}>
      {children}
    </a>
  );
}
