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
import { Magnetic, WordSwap } from "@/components/site/effects";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ProjectCard } from "@/components/site/ProjectCard";
import { projectsQuery, experiencesQuery, settingsQuery, type Project } from "@/lib/portfolio";
import { send } from "@/lib/send";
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
// The hero stays painted from the first frame (it only slides), so the page's main text
// is not held back until the opening curtain finishes.
const riseUp = {
  hidden: { y: 32 },
  show: { y: 0, transition: { duration: 0.7, ease } },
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

function HomeContent() {
  const { t } = useLanguage();
  const [intro, setIntro] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem("ic-intro-seen");
    sessionStorage.setItem("ic-intro-seen", "1");
    const t = setTimeout(() => setIntro(false), seen ? 100 : 500);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="min-h-screen">
      <AnimatePresence>
        {intro && (
          <motion.div
            key="curtain"
            className="fixed inset-0 z-40 flex items-center justify-center bg-ink"
            exit={{ y: "-100%", transition: { duration: 1.1, delay: 0.1, ease: [0.65, 0, 0.35, 1] } }}
          >
            <motion.div layoutId="brand-logo" transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }} className="w-[40vw]">
              <Logo className="h-auto w-full" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SiteHeader showLogo={!intro} />

      <motion.main initial="hidden" animate={intro ? "hidden" : "show"} variants={stagger}>
        <Hero />
        <Works />
        
        <ExperienceSection />
        
        <About />
      </motion.main>

      <footer>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-4 sm:flex-row">
          <Logo className="h-30 w-auto" />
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

function Hero() {
  const { t } = useLanguage();
  return (
    <motion.section variants={stagger} className="mx-auto max-w-7xl px-6 pb-6 pt-32 md:pb-8 md:pt-36">
      <motion.div variants={riseUp}>
        <Heading level={1} uppercase className="max-w-5xl">
          <span className="sr-only">{t.heroTitle}</span>
          <WordSwap words={t.heroWords} />
        </Heading>
      </motion.div>
      <motion.div variants={riseUp} className="mt-8 flex flex-wrap gap-3">
        <Badge variant="lime">{t.badgeArtDirection}</Badge>
        <Badge variant="magenta">{t.badgeBrandDesign}</Badge>
      </motion.div>
    </motion.section>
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
      const large = p.is_featured && pending % 2 === 0;
      out.push({ p, large });
      if (!large) pending++;
    }
    return out;
  }, [projects]);

  return (
    <motion.section variants={fadeUp} id="trabalhos" className="scroll-mt-24">
      <div className="mx-auto max-w-7xl px-6 py-6 md:py-8">
        <div className="mb-8">
          <Heading level={2} uppercase>{t.works}</Heading>
        </div>
        <motion.div layout className="grid gap-x-8 gap-y-10 md:grid-cols-2">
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
      <div className="mx-auto grid max-w-7xl gap-8 px-6 py-6 md:grid-cols-[1fr_2fr] md:py-8">
        <div>
          <Heading level={2} uppercase>{t.experience}</Heading>
        </div>
        <ul className="border-t border-border">
          {items.map((e) => {
            const isOpen = open === e.id;
            return (
              <li key={e.id} className="border-b border-border">
                <button
                  onClick={() => setOpen(isOpen && !window.matchMedia("(hover: hover)").matches ? null : e.id)}
                  onPointerEnter={(ev) => { if (ev.pointerType === "mouse") setOpen(e.id); }}
                  aria-expanded={isOpen}
                  className="group grid w-full grid-cols-[1fr_auto] items-center gap-4 py-6 text-left focus-visible:outline-2 focus-visible:outline-accent-lime"
                >
                  <div>
                    <Heading level={3} className={isOpen ? "text-accent-yellow" : ""}>{pick(lang, e.role, e.role_pt)}</Heading>
                    <Text variant="muted" className="mt-1">{e.company}, {pick(lang, e.location, e.location_pt)}</Text>
                  </div>
                  <Text variant="caption">{pick(lang, e.period, e.period_pt)}</Text>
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

function About() {
  const { data: s } = useSuspenseQuery(settingsQuery);
  const { lang, t } = useLanguage();
  const email = s?.email ?? "";
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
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

const socials = [
    ["LinkedIn", s?.linkedin],
    ["Behance", s?.github],
  ].filter(([, url]) => url) as [string, string][];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? "").trim().slice(0, 120),
      email: String(fd.get("email") ?? "").trim().slice(0, 255),
      message: String(fd.get("message") ?? "").trim().slice(0, 4000),
    };
    if (!payload.name || !payload.email.includes("@") || !payload.message) return setStatus("error");
    setStatus("sending");
    try { await send("contato", payload); } catch { return setStatus("error"); }
    setStatus("sent");
    (e.target as HTMLFormElement).reset();
  }

  return (
    <>
      <motion.section variants={fadeUp} id="sobre" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 py-6 lg:grid-cols-[auto_1fr] md:py-8">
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
              <Text key={i} variant={i === 0 ? "lead" : "body"} className="mt-6 text-muted-foreground">
                {para}
              </Text>
            ))}
            {socials.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-3">
              {socials.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer">
                  <Magnetic><Button variant="outline" size="sm" tabIndex={-1}>{label} ↗</Button></Magnetic>
                </a>
              ))}
            </div>
            )}
          </div>
        </div>
      </motion.section>

      <motion.section variants={fadeUp} id="contato" className="scroll-mt-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-6 md:grid-cols-2 md:py-8">
          <div>
            <Heading level={2} uppercase>{t.letsTalk}</Heading>
            <div className="mt-8 flex flex-col items-start gap-4">
              <Text variant="lead">{email}</Text>
              {s?.whatsapp && (
                <a
                  href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(pick(lang, s.whatsapp_message, s.whatsapp_message_pt))}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Magnetic><Button variant="outline" size="sm" tabIndex={-1}>WhatsApp ↗</Button></Magnetic>
                </a>
              )}
            </div>
          </div>
          <Card variant="surface">
            <form onSubmit={onSubmit} className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="name">{t.name}</Label>
                <Input id="name" name="name" required maxLength={120} placeholder={t.namePh} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="email">{t.email}</Label>
                <Input id="email" name="email" type="email" required maxLength={255} placeholder={t.emailPh} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="message">{t.message}</Label>
                <Textarea id="message" name="message" required maxLength={4000} rows={5} placeholder={t.messagePh} />
              </div>
              <Magnetic strength={0.2}>
                <Button type="submit" size="lg" disabled={status === "sending"}>
                  {status === "sending" ? t.sending : t.send}
                </Button>
              </Magnetic>
              {status === "sent" && <Text className="text-success">{t.sent}</Text>}
              {status === "error" && <Text className="text-destructive">{t.formError}</Text>}
            </form>
          </Card>
        </div>
      </motion.section>
    </>
  );
}
