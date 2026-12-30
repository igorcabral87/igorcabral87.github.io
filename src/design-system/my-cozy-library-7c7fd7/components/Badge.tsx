import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "yellow" | "lime" | "magenta" | "neutral";
}

const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
  yellow: "bg-accent-yellow text-on-accent",
  lime: "bg-accent-lime text-on-accent",
  magenta: "bg-accent-magenta text-paper",
  neutral: "bg-surface-raised text-paper border border-border",
};

/**
 * Neon pill chip for labels and categories — the portfolio's signature
 * highlight element. Keep copy short (1–3 words).
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "yellow", ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-pill px-3 py-1 font-display text-xs font-bold uppercase tracking-wide",
        variants[variant],
        className,
      )}
      {...props}
    />
  ),
);
Badge.displayName = "Badge";
