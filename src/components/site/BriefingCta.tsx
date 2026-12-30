import { Link } from "@tanstack/react-router";
import { Card, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { useLanguage } from "@/lib/i18n";

/** Call to action to the briefing. `compact` is the lower version used at the top of the home page. */
export function BriefingCta({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-7xl px-6 py-6 md:py-10">
      <Card variant="surface" className={`flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between ${compact ? "p-6 md:p-8" : "p-8 md:p-14"}`}>
        <div>
          <Heading level={compact ? 3 : 2} uppercase>{t.ctaTitle}</Heading>
          {!compact && <Text variant="lead" className="mt-4 text-muted-foreground">{t.ctaText}</Text>}
        </div>
        <Link
          to="/briefing"
          className="inline-flex h-12 shrink-0 items-center justify-center rounded-pill bg-accent-yellow px-8 font-display text-base font-bold uppercase tracking-wide text-on-accent transition-colors hover:bg-accent-yellow/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-lime"
        >
          {t.ctaButton}
        </Link>
      </Card>
    </div>
  );
}
