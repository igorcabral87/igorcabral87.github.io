import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "surface" | "raised" | "outline";
}

const variants: Record<NonNullable<CardProps["variant"]>, string> = {
  surface: "bg-surface shadow-card",
  raised: "bg-surface-raised shadow-pop",
  outline: "bg-transparent border border-border",
};

/** Dark surface container for grouped content. */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = "surface", ...props }, ref) => (
    <div
      ref={ref}
      className={cn("rounded-lg p-6", variants[variant], className)}
      {...props}
    />
  ),
);
Card.displayName = "Card";
