import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface TextProps extends HTMLAttributes<HTMLParagraphElement> {
  variant?: "body" | "lead" | "muted" | "caption";
}

const variants: Record<NonNullable<TextProps["variant"]>, string> = {
  body: "text-base text-paper",
  lead: "text-lg md:text-xl text-paper",
  muted: "text-base text-muted-foreground",
  caption: "text-xs text-muted-foreground",
};

/** Body copy and supporting text. */
export const Text = forwardRef<HTMLParagraphElement, TextProps>(
  ({ className, variant = "body", ...props }, ref) => (
    <p
      ref={ref}
      className={cn("font-body leading-relaxed", variants[variant], className)}
      {...props}
    />
  ),
);
Text.displayName = "Text";
