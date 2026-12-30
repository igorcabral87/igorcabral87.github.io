import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

/** Text input on the dark canvas; pair with Label. */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid = false, ...props }, ref) => (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-paper placeholder:text-muted-foreground",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-lime",
        "disabled:cursor-not-allowed disabled:opacity-40",
        invalid && "border-destructive focus-visible:outline-destructive",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
