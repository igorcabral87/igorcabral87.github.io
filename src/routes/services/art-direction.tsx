import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Badge, Button, Card, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { SiteHeader } from "@/components/site/SiteHeader";
import { settingsQuery } from "@/lib/portfolio";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/services/art-direction")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Freelance Art Director — Igor Cabral" },
      {
        name: "description",
        content:
          "Hire Igor Cabral as a freelance art director: brand identity, campaign visuals and art direction for companies in Brazil and worldwide.",
      },
      { property: "og:title", content: "Freelance Art Director — Igor Cabral" },
      {
        property: "og:description",
        content:
          "Freelance art direction and brand design: visual identity, campaign visuals and design systems of taste for ambitious brands.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    try {
      return await context.queryClient.ensureQueryData(settingsQuery);
    } catch {
      return null;
    }
  },
  component: ArtDirectionServices,
});

const ease = [0.22, 1, 0.36, 1] as const;

const badges = ["lime", "magenta", "yellow"] as const;

function ArtDirectionServices() {
  const loaderData = Route.useLoaderData();
  if (!loaderData) return null;
  return <ArtDirectionContent />;
}

function ArtDirectionContent() {
  const { data: s } = useSuspenseQuery(settingsQuery);
  const email = s?.email ?? "";
  const { t } = useLanguage();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <motion.main
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
      >
        <section className="mx-auto max-w-7xl px-6 pb-24 pt-40 md:pt-56">
          <Badge variant="lime">{t.sAvailable}</Badge>
          <Heading level={1} uppercase className="mt-8 max-w-5xl">
            {t.sTitle}
          </Heading>
          <Text variant="lead" className="mt-8 max-w-2xl text-muted-foreground">
            {t.sLead}
          </Text>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-24">
          <Heading level={2} uppercase>{t.sWhat}</Heading>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {t.services.map((svc, i) => (
              <Card key={svc.title} variant="surface" className="flex flex-col gap-4">
                <Badge variant={badges[i]}>{svc.title}</Badge>
                <Text variant="muted">{svc.body}</Text>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-24">
          <div className="grid gap-12 md:grid-cols-[1fr_2fr]">
            <Heading level={2} uppercase>{t.sHow}</Heading>
            <ul className="flex flex-col gap-8">
              {t.steps.map((step) => (
                <li key={step.title}>
                  <Heading level={3}>{step.title}</Heading>
                  <Text variant="muted" className="mt-2 max-w-2xl">{step.body}</Text>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2">
          <div>
            <Heading level={2} uppercase>{t.sStart}</Heading>
            <Text variant="lead" className="mt-8 text-muted-foreground">
              {t.sStartLead}
            </Text>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link to="/" hash="contato">
                <Button size="lg" tabIndex={-1}>{t.sBrief}</Button>
              </Link>
            </div>
            {email && <Text variant="lead" className="mt-6">{email}</Text>}
          </div>
          <Card variant="surface">
            <Text variant="muted">
              {t.sNote}
            </Text>
          </Card>
        </section>
      </motion.main>
      <footer>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-10 sm:flex-row">
          <Text variant="caption">{t.rights}</Text>
          <Link to="/" className="text-sm text-muted-foreground hover:text-paper">
            {t.sBack}
          </Link>
        </div>
      </footer>
    </div>
  );
}
