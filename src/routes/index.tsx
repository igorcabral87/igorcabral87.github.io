import { LogoWriting } from "@/components/site/LogoWriting";
import { BriefingCta } from "@/components/site/BriefingCta";
import { FaBehance, FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa6";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Heading,
  Input,
  Label,
  Logo,
  Text,
  Textarea,
} from "@/design-system/my-cozy-library-7c7fd7";
import { Magnetic } from "@/components/site/effects";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ProjectCard } from "@/components/site/ProjectCard";
import { projectsQuery, experiencesQuery, settingsQuery, type Project } from "@/lib/portfolio";
import { pick, useLanguage } from "@/lib/i18n";
import { portfolioStructuredData, serializeStructuredData } from "@/lib/seo";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: ({ loaderData }) => ({
    scripts: [{
      type: "application/ld+json",
      children: serializeStructuredData(portfolioStructuredData(loaderData?.[2])),
    }],
    meta: [
      { title: "Igor Cabral — Graphic Design & Art Direction" },
      { name: "description", content: "Branding, visual identity and art direction projects by Igor Cabral, a graphic designer from Brazil working worldwide." },
      { property: "og:title", content: "Igor Cabral — Graphic Design & Art Direction" },
      { property: "og:description", content: "Selected projects, experience, and contact information for Igor Cabral." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData === null ? [{ name: "robots", content: "noindex" }] : []),
    ],
  }),
  loader: async ({ context }) => {
    try {
      return await Promise.all([
        context.queryClient.ensureQueryData({ ...projectsQuery, revalidateIfStale: true }),
        Promise.resolve(null),
        context.queryClient.ensureQueryData({ ...settingsQuery, revalidateIfStale: true }),
      ]);
    } catch {
      return null;
    }
  },
  component: Index,
});

const ease = [0.22, 1, 0.36, 1] as const;
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

function Index() {
  const loaderData = Route.useLoaderData();
  if (!loaderData) return null;
  return <HomeContent />;
}

// Lives in memory only, so a reload resets it.
let introPlayed = false;

function HomeContent() {
  const { t } = useLanguage();
  const [intro, setIntro] = useState(true);
  // The logo is written on every page load, not when coming back from another page of the site.
  const [write] = useState(
    () => !introPlayed && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [written, setWritten] = useState(false);

  useEffect(() => {
    if (!intro) introPlayed = true;
    // Short pause on the finished logo; the longer wait is only a safety net.
    const timer = setTimeout(() => setIntro(false), !write ? 150 : written ? 150 : 6000);
    return () => clearTimeout(timer);
  }, [intro, write, written]);

  return (
    <div className="min-h-screen">
      <AnimatePresence>
        {intro && (
          <motion.div
            key="curtain"
            onClick={() => setIntro(false)}
            className="fixed inset-0 z-40 flex items-center justify-center bg-ink"
            exit={{ opacity: 0, transition: { duration: 0.9, delay: 0.2, ease: "easeInOut" } }}
          >
            <motion.div layoutId="brand-logo" transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }} className="w-[75vw] md:w-[40vw]">
              {write ? <LogoWriting onDone={() => setWritten(true)} /> : <Logo className="h-auto w-full" />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SiteHeader showLogo={!intro} />

      <motion.main initial="hidden" animate={intro ? "hidden" : "show"} variants={stagger} className="pt-24">
        <h1 className="sr-only">Igor Cabral — {t.heroTitle}</h1>
        <Works />
        
        <ExperienceSection />
        
        <About />
      </motion.main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <Logo className="h-24 w-auto" />
          <SocialLinks />
          <div className="flex flex-col items-center gap-2 sm:items-end">
            <Link to="/services/art-direction" className="text-sm text-muted-foreground hover:text-paper">
              {t.artDirServices} ↗
            </Link>
            <Link to="/blog" className="text-sm text-muted-foreground hover:text-paper">{t.blog} ↗</Link>
            <Text variant="caption">{t.rights}</Text>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Works() {
  const { data: projects } = useSuspenseQuery(projectsQuery);
  const { t } = useLanguage();

  // Editorial rhythm: featured → full width, others pair up in 2 columns.
  const layout = useMemo(() => {
    const out: { p: Project; large: boolean }[] = [];
    let pending = 0;
    for (const p of projects) {
      const large = out.length === 0;
      out.push({ p, large });
      if (!large) pending++;
    }
    return out;
  }, [projects]);

  return (
    <motion.section variants={fadeUp} id="trabalhos" className="scroll-mt-24">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-6 md:pb-24 md:pt-8">
        <div className="mb-8">
          <Heading level={2} uppercase>{t.works}</Heading>
        </div>
        <motion.div layout className="grid gap-x-8 gap-y-12 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {layout.map(({ p, large }, index) => (
              <ProjectCard key={p.id} project={p} large={large} priority={index === 0} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.section>
  );
}

function ExperienceSection() {
  const { data: items } = useSuspenseQuery(experiencesQuery);
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  return (
    <motion.section variants={fadeUp} id="experiencia" className="scroll-mt-24">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 pb-16 md:grid-cols-3 md:pb-24">
        <div>
          <Heading level={2} uppercase>{t.experience}</Heading>
        </div>
        <ul className="border-t border-border md:col-span-2">
          {items.map((e) => {
            const isOpen = open === e.id;
            return (
              <li key={e.id} className="border-b border-border">
                <button
                  onClick={() => setOpen(isOpen && !window.matchMedia("(hover: hover)").matches ? null : e.id)}
                  onPointerEnter={(ev) => { if (ev.pointerType === "mouse") setOpen(e.id); }}
                  aria-expanded={isOpen}
                  className="group grid w-full grid-cols-1 items-center gap-1 py-6 text-left sm:grid-cols-[1fr_auto] sm:gap-6 focus-visible:outline-2 focus-visible:outline-accent-lime"
                >
                  <div>
                    <Heading level={4} className={isOpen ? "text-accent-yellow" : ""}>{pick(lang, e.role, e.role_pt)}</Heading>
                    <Text variant="muted" className="mt-1">{e.company}, {pick(lang, e.location, e.location_pt)}</Text>
                  </div>
                  <Text variant="muted">{pick(lang, e.period, e.period_pt)}</Text>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease }}
                      className="overflow-hidden"
                    >
                      <div className="max-w-2xl pb-6 text-muted-foreground">
                        <Text><strong>{lang === "pt" ? "Principais responsabilidades:" : "Core Responsibilities:"}</strong></Text>
                        <ul className="mt-2 list-disc space-y-1 pl-5">
                          {pick(lang, e.description, e.description_pt).split("\n").map((line: string) => <li key={line}>{line}</li>)}
                        </ul>
                        <Text className="mt-4 text-muted-foreground"><strong>{lang === "pt" ? "Principais tecnologias e ferramentas:" : "Key Technologies and Tools:"}</strong> {pick(lang, e.tools, e.tools_pt)}</Text>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.section>
  );
}

const socialIcons: Record<string, typeof FaBehance> = { Behance: FaBehance, WhatsApp: FaWhatsapp, LinkedIn: FaLinkedinIn, Instagram: FaInstagram };
function SocialIcon({ name }: { name: string }) {
  const Icon = socialIcons[name];
  return <Icon aria-hidden className="h-6 w-6" />;
}

function SocialLinks() {
  const { data: s } = useSuspenseQuery(settingsQuery);
  const { lang } = useLanguage();
  return (
    <div className="flex flex-wrap justify-center gap-3">
            {[
              ["Behance", s?.github],
              ["WhatsApp", s?.whatsapp && `https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(pick(lang, s.whatsapp_message, s.whatsapp_message_pt))}`],
              ["LinkedIn", s?.linkedin],
              ["Instagram", s?.instagram],
            ].map(([label, url]) => url ? (
              <Magnetic key={label}>
                <a href={url} target="_blank" rel="noreferrer" aria-label={String(label)} title={String(label)} className="flex h-14 w-14 items-center justify-center rounded-pill border border-border bg-transparent text-paper transition-colors hover:border-accent-yellow hover:bg-accent-yellow hover:text-on-accent focus-visible:outline-2 focus-visible:outline-accent-lime">
                  <SocialIcon name={String(label)} />
                </a>
              </Magnetic>
            ) : null)}
    </div>
  );
}

function About() {
  const { data: s } = useSuspenseQuery(settingsQuery);
  const { lang, t } = useLanguage();
  const textRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  // Square photo with the same height as the text: find the smallest side where the text beside it still fits.
  useEffect(() => {
    const text = textRef.current, photo = photoRef.current, row = photo?.parentElement;
    if (!text || !photo || !row) return;
    const setSide = (v: string) => { photo.style.width = v; photo.style.height = v; };
    let lastWidth = 0;
    const fit = () => {
      lastWidth = row.clientWidth;
      if (!window.matchMedia("(min-width: 1024px)").matches) return setSide("");
      let lo = 160, hi = Math.round(row.clientWidth * 0.55);
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        setSide(`${mid}px`);
        if (text.offsetHeight > mid) lo = mid; else hi = mid;
      }
      setSide(`${hi}px`);
    };
    fit();
    document.fonts.ready.then(fit);
    const ro = new ResizeObserver(() => { if (row.clientWidth !== lastWidth) fit(); });
    ro.observe(row);
    return () => ro.disconnect();
  }, [lang]);

  return (
    <>
      <motion.section variants={fadeUp} id="sobre" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 items-start pb-16 lg:grid-cols-[auto_1fr] md:pb-24">
          <div ref={photoRef} className="aspect-square w-full max-w-sm overflow-hidden rounded-lg border border-border bg-surface">
            {s?.avatar_url ? (
              <img src={s.avatar_url} alt={lang === "pt" ? "Retrato de Igor Cabral, designer gráfico e diretor de arte" : "Portrait of Igor Cabral, graphic designer and art director"} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="font-script text-6xl text-muted-foreground">Igor</span>
              </div>
            )}
          </div>
          <div ref={textRef}>
            <Heading level={2} uppercase>{t.about}</Heading>
            {pick(lang, s?.bio ?? "", s?.bio_pt).split(/\n\n+/).map((para, i) => (
              <Text key={i} variant="lead" className="mt-6 text-muted-foreground">
                {para}
              </Text>
            ))}
          </div>
        </div>
      </motion.section>

      <motion.div variants={fadeUp}><BriefingCta /></motion.div>
    </>
  );
}
