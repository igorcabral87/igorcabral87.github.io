import { createElement, forwardRef, type HTMLAttributes } from "react";
import { cn } from "../lib/utils";

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: 1 | 2 | 3 | 4;
  uppercase?: boolean;
}

const levels: Record<NonNullable<HeadingProps["level"]>, string> = {
  1: "text-5xl md:text-7xl font-black tracking-tight",
  2: "text-3xl md:text-5xl font-black tracking-tight",
  3: "text-2xl md:text-3xl font-extrabold tracking-tight",
  4: "text-lg md:text-xl font-bold",
};

/**
 * Display headline in heavy Archivo — the hero of every page.
 * Use uppercase for poster-style statements.
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, level = 2, uppercase = false, ...props }, ref) =>
    createElement(`h${level}`, {
      ref,
      className: cn(
        "font-display text-paper",
        levels[level],
        uppercase && "uppercase",
        className,
      ),
      ...props,
    }),
);
Heading.displayName = "Heading";
