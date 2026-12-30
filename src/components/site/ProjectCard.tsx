import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Badge, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { categoryLabel, pick, useLanguage } from "@/lib/i18n";
import { isHiddenCategory, type Project } from "@/lib/portfolio";
import { projectMediaAlt } from "@/lib/portfolio-alt";
import { coverSrcSet } from "@/lib/cover-variants";

export function ProjectCard({ project, large, priority }: { project: Project; large?: boolean; priority?: boolean }) {
  const { lang, t } = useLanguage();
  const [hover, setHover] = useState(false);
  const cx = useSpring(useMotionValue(0), { stiffness: 400, damping: 30 });
  const cy = useSpring(useMotionValue(0), { stiffness: 400, damping: 30 });
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [4, -4]), { stiffness: 200, damping: 20 });
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-4, 4]), { stiffness: 200, damping: 20 });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
      whileHover={{ y: -6 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width - 0.5);
        y.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={large ? "md:col-span-2" : ""}
    >
      <Link to="/project/$slug" params={{ slug: project.slug }} className="group block">
        <div
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            cx.set(e.clientX - r.left);
            cy.set(e.clientY - r.top);
          }}
          className={`relative cursor-none overflow-hidden rounded-lg border border-border bg-surface ${large ? "aspect-[16/8]" : "aspect-[4/3]"}`}
        >
          <img
            src={project.cover_image}
            alt={projectMediaAlt(project, project.cover_image, lang)}
            srcSet={coverSrcSet(project.cover_image)}
            sizes={large ? "(min-width: 1280px) 1232px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
            loading={priority ? "eager" : "lazy"}
            fetchPriority={priority ? "high" : "auto"}
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <AnimatePresence>
            {hover && (
              <motion.div
                aria-hidden
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                style={{ x: cx, y: cy }}
                className="pointer-events-none absolute left-0 top-0 z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <Badge variant="yellow">{t.viewCase}</Badge>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute left-4 top-4 flex gap-2">
            <Badge variant="neutral">{project.year}</Badge>
            {!isHiddenCategory(project.category) && (
              <Badge variant={large ? "yellow" : "lime"}>{categoryLabel(lang, project.category)}</Badge>
            )}
          </div>
        </div>
        <div className="mt-5 flex items-start justify-between gap-6">
          <div>
            <Heading level={3} uppercase>{project.title}</Heading>
            <Text variant="muted" className="mt-2 max-w-xl">{pick(lang, project.summary, project.summary_pt)}</Text>
          </div>
          <span className="font-display text-2xl text-muted-foreground transition-all group-hover:translate-x-1 group-hover:text-accent-yellow">
            →
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
