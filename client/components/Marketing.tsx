import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export const GITHUB_URL = "https://github.com/creova-gif/codalot";
export const PILOT_EMAIL = "hello@codalot.school";

/** Small mono uppercase eyebrow pill, as in the brand kit. */
export function Eyebrow({ children, dark, className }: { children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-full border px-4 py-[7px] font-mono text-[11px] tracking-[0.12em]",
        dark ? "border-mint/25 bg-mint/10 text-butter" : "border-rule bg-white text-mint-dark",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Pill CTA — primary (ink on light / butter on dark) or outline. */
export function PillLink({
  to,
  href,
  children,
  variant = "primary",
  dark,
  className,
}: {
  to?: string;
  href?: string;
  children: ReactNode;
  variant?: "primary" | "outline";
  dark?: boolean;
  className?: string;
}) {
  const cls = cn(
    "inline-flex items-center rounded-full px-7 py-3.5 text-base font-extrabold transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-berry",
    variant === "primary"
      ? dark
        ? "bg-butter font-sans text-forest-deep"
        : "bg-forest font-sans text-white"
      : dark
        ? "border border-mint/40 font-dmsans text-white"
        : "border border-rule bg-white font-dmsans text-forest",
    className,
  );
  if (href) {
    return (
      <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link to={to ?? "/"} className={cls}>
      {children}
    </Link>
  );
}

/** Small mono kicker label (no pill). */
export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("font-mono text-[10px] tracking-[0.12em]", className)}>{children}</span>;
}
