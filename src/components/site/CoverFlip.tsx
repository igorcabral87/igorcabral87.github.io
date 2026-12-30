import { useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { useEffect, useMemo, useState, type RefObject } from "react";
import { type Project } from "@/lib/portfolio";

/**
 * Leafs through the project images on top of the cover.
 * With a mouse it runs while the card is hovered; on touch it follows the page scroll.
 */
export function CoverFlip({ project, hover, target }: { project: Project; hover: boolean; target: RefObject<HTMLDivElement | null> }) {
  const frames = useMemo(
    () => [...new Set(project.gallery_images)].filter((src) => src !== project.cover_image && !/\.(mp4|webm|mov)$/i.test(src)).slice(0, 4),
    [project],
  );
  const reduce = useReducedMotion();
  const [touch, setTouch] = useState(false);
  const [index, setIndex] = useState(0); // 0 = cover
  const [load, setLoad] = useState(false);
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.6", "start 0"] });

  useEffect(() => setTouch(window.matchMedia("(hover: none)").matches), []);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!touch || reduce) return;
    if (v > 0) setLoad(true);
    setIndex(Math.min(frames.length, Math.max(0, Math.floor(v * (frames.length + 1)))));
  });

  useEffect(() => {
    if (touch || reduce) return;
    if (!hover) return setIndex(0);
    setLoad(true);
    let timer = window.setTimeout(function next() {
      setIndex((i) => (i + 1) % (frames.length + 1));
      timer = window.setTimeout(next, 900);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [hover, touch, reduce, frames.length]);

  if (!load) return null;
  return (
    <>
      {frames.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          aria-hidden
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${index > i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </>
  );
}
