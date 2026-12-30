import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg";
}

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-accent-yellow text-on-accent hover:bg-accent-yellow/85 active:bg-accent-yellow/75",
  secondary:
    "bg-accent-magenta text-paper hover:bg-accent-magenta/85 active:bg-accent-magenta/75",
  outline:
    "border border-border bg-transparent text-paper hover:bg-surface-raised active:bg-surface",
  ghost: "bg-transparent text-paper hover:bg-surface-raised active:bg-surface",
  destructive:
    "bg-destructive text-on-accent hover:bg-destructive/85 active:bg-destructive/75",
};

const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-4 text-xs",
  md: "h-10 px-6 text-sm",
  lg: "h-12 px-8 text-base",
};

/**
 * Pill-shaped action button. Primary is the neon yellow chip from the brand;
 * use secondary (magenta) sparingly for one competing action per view.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-pill font-display font-bold uppercase tracking-wide transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-lime",
        "disabled:pointer-events-none disabled:opacity-40",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
