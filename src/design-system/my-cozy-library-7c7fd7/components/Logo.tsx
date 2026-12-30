import { forwardRef, type ImgHTMLAttributes } from "react";
import { cn } from "../lib/utils";
import logoBlack from "../assets/logos/igor-cabral-logo-black.png";
import logoWhite from "../assets/logos/igor-cabral-logo-white.png";

export interface LogoProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> {
  variant?: "white" | "black";
}

/**
 * The Igor Cabral script logotype. Use `white` on the dark canvas (default),
 * `black` on light surfaces. Never recolor or redraw — these are the brand
 * assets.
 */
export const Logo = forwardRef<HTMLImageElement, LogoProps>(
  ({ className, variant = "white", alt = "Igor Cabral", ...props }, ref) => (
    <img
      ref={ref}
      src={variant === "white" ? logoWhite : logoBlack}
      alt={alt}
      className={cn("h-10 w-auto select-none", className)}
      {...props}
    />
  ),
);
Logo.displayName = "Logo";
