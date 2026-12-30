import { forwardRef, type LabelHTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

/** Form label; wire to its control with htmlFor. */
export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "block font-display text-xs font-bold uppercase tracking-wide text-muted-foreground",
        className,
      )}
      {...props}
    />
  ),
);
Label.displayName = "Label";
