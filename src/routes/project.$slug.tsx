import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { Badge, Button, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { Parallax } from "@/components/site/effects";
import { SiteHeader } from "@/components/site/SiteHeader";
import { categoryLabel, pick, useLanguage } from "@/lib/i18n";
import { isHiddenCategory, projectQuery, projectsQuery } from "@/lib/portfolio";
import { projectMediaAlt } from "@/lib/portfolio-alt";

const isVideo = (src: string) => /\.(mp4|webm)(\?|$)/i.test(src);

export const Route = createFileRoute("/project/$slug")({
  staticData: { sitemap: true },
  loader: async ({ context, params }) => {
    let p;
    try {
      p = await context.queryClient.ensureQueryData({ ...projectQuery(params.slug), revalidateIfStale: true });
    } catch {
      return null;
    }
    if (!p) throw notFound();
    try {
      await context.queryClient.ensureQueryData({ ...projectsQuery, revalidateIfStale: true });
    } catch {
      return null;
    }
    return p;
  },
  head: ({ loaderData }) => {
    if (loaderData === null) return { meta: [{ title: "Maintenance — Igor Cabral" }, { name: "robots", content: "noindex" }] };
    if (!loaderData) return { meta: [{ title: "Project not found" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.title} — Igor Cabral`;
    return {
      meta: [
        { title: t },
        { name: "description", content: loaderData.summary },
        { property: "og:title", content: t },
        { property: "og:description", content: loaderData.summary },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(/^https:\/\//.test(loaderData.cover_image) ? [
          { property: "og:image", content: loaderData.cover_image },
          { name: "twitter:image", content: loaderData.cover_image },
        ] : []),
      ],
    };
  },
  notFoundComponent: ProjectNotFound,
  component: ProjectPage,
});

function ProjectNotFound() {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-ink">
      <Heading level={2} uppercase>{t.projectNotFound}</Heading>
      <Link to="/"><Button tabIndex={-1}>{t.goBack}</Button></Link>
    </div>
  );
}

function ProjectPage() {
  const loaderData = Route.useLoaderData();
  if (!loaderData) return null;
  return <ProjectContent />;
}

function ProjectContent() {
  const { slug } = Route.useParams();
  const { lang, t } = useLanguage();
  const { data: p } = useSuspenseQuery(projectQuery(slug));
  if (!p) return <ProjectNotFound />;
  const images = [...new Set([p.cover_image, ...p.gallery_images])].filter(Boolean);
  const { data: all } = useSuspenseQuery(projectsQuery);
  const idx = all.findIndex((x) => x.slug === p.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const prev = all.length > 2 ? all[(idx - 1 + all.length) % all.length] : null;
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % images.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, images.length]);

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <motion.main
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <section className="mx-auto max-w-7xl px-6 pb-16 pt-36">
          <Link to="/" hash="trabalhos" className="text-sm text-muted-foreground hover:text-paper">
            {t.allProjects}
          </Link>
          <div className="mt-8 flex flex-wrap gap-2">
            {p.year && <Badge variant="neutral">{p.year}</Badge>}
          </div>
          <Heading level={1} uppercase className="mt-6">{p.title}</Heading>
          <div className="mt-10 grid gap-8 border-t border-border pt-8 md:grid-cols-[1fr_2fr]">
            <div className="flex flex-col gap-4">
              {p.client && <div><Text variant="caption">{t.client}</Text><Text>{p.client}</Text></div>}
              {p.year && <div><Text variant="caption">{t.year}</Text><Text>{p.year}</Text></div>}
              {!isHiddenCategory(p.category) && (
                <div><Text variant="caption">{t.discipline}</Text><Text>{categoryLabel(lang, p.category)}</Text></div>
              )}
            </div>
            <Text variant="lead" className="text-muted-foreground">{pick(lang, p.summary, p.summary_pt)}</Text>
          </div>
        </section>

        {images[0] && (
          <div className="px-6">
            <button type="button" onClick={() => setOpen(0)} aria-label={`${p.title} — ${t.imageN} 1`} className="mx-auto block w-full max-w-7xl cursor-zoom-in">
              <Parallax className="rounded-lg border border-border"><Media src={images[0]} alt={projectMediaAlt(p, images[0], lang)} bare /></Parallax>
            </button>
          </div>
        )}

        <section className="mx-auto max-w-3xl px-6 py-24">
          <ReactMarkdown
            components={{
              h2: ({ children }) => <Heading level={2} uppercase className="mb-4 mt-12 first:mt-0">{children}</Heading>,
              h3: ({ children }) => <Heading level={3} className="mb-3 mt-8">{children}</Heading>,
              p: ({ children }) => <Text variant="lead" className="mb-4 text-muted-foreground">{children}</Text>,
              li: ({ children }) => <li className="ml-6 list-disc text-muted-foreground">{children}</li>,
            }}
          >
            {pick(lang, p.content, p.content_pt)}
          </ReactMarkdown>
        </section>

        <section className="flex flex-col gap-8 px-6 pb-24">
          {images.slice(1).map((src, i) => (
            <motion.button
              type="button"
              key={src + i}
              onClick={() => setOpen(i + 1)}
              aria-label={`${p.title} — ${t.imageN} ${i + 2}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7 }}
              className="mx-auto block w-full max-w-7xl cursor-zoom-in"
            >
              <Parallax className="rounded-lg border border-border"><Media src={src} alt={projectMediaAlt(p, src, lang)} lazy bare /></Parallax>
            </motion.button>
          ))}
        </section>

        {next && (
          <nav className="mx-auto grid max-w-7xl gap-6 px-6 pb-24 md:grid-cols-2">
            {prev ? (
              <Link to="/project/$slug" params={{ slug: prev.slug }} className="group flex flex-col gap-3">
                <Text variant="caption">← {t.prevProject}</Text>
                <Heading level={2} uppercase className="transition-colors group-hover:text-accent-yellow">{prev.title}</Heading>
              </Link>
            ) : <div />}
            <Link to="/project/$slug" params={{ slug: next.slug }} className="group flex flex-col gap-3 md:items-end md:text-right">
              <Text variant="caption">{t.nextProject} →</Text>
              <Heading level={2} uppercase className="transition-colors group-hover:text-accent-yellow">{next.title}</Heading>
            </Link>
          </nav>
        )}
      </motion.main>

      <AnimatePresence>
        {open !== null && images[open] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink p-6"
          >
            <div className="absolute right-6 top-6 flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setOpen(null)}>{t.closeLb} ✕</Button>
            </div>
            {images.length > 1 && (
              <>
                <div className="absolute left-6 top-1/2 -translate-y-1/2">
                  <Button variant="ghost" aria-label={t.prevProject} onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + images.length) % images.length); }}>←</Button>
                </div>
                <div className="absolute right-6 top-1/2 -translate-y-1/2">
                  <Button variant="ghost" aria-label={t.nextProject} onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % images.length); }}>→</Button>
                </div>
              </>
            )}
            <motion.div
              key={open}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              drag={images.length > 1 && !isVideo(images[open]) ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) < 60) return;
                setOpen((open + (info.offset.x < 0 ? 1 : -1) + images.length) % images.length);
              }}
              className="flex h-full max-w-full items-center"
            >
              {isVideo(images[open]) ? (
                <video src={images[open]} aria-label={projectMediaAlt(p, images[open], lang)} autoPlay loop muted playsInline controls className="max-h-full max-w-full" />
              ) : (
                <img src={images[open]} alt={projectMediaAlt(p, images[open], lang)} draggable={false} className="max-h-full max-w-full object-contain" />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Media({ src, alt, lazy, bare }: { src: string; alt: string; lazy?: boolean; bare?: boolean }) {
  const cls = bare ? "block w-full object-cover" : "w-full rounded-lg border border-border object-cover";
  return isVideo(src) ? (
    <video src={src} autoPlay loop muted playsInline aria-label={alt} className={cls} />
  ) : (
    <img src={src} alt={alt} loading={lazy ? "lazy" : undefined} className={cls} />
  );
}
