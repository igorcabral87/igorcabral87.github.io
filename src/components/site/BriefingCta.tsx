import { Link } from "@tanstack/react-router";
import { Card, Heading, Text } from "@/design-system/my-cozy-library-7c7fd7";
import { useLanguage } from "@/lib/i18n";

/** Call to action to the briefing. */
export function BriefingCta() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-7xl px-6 py-6 md:py-10">
      <Card variant="surface" className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between p-8 md:p-14">
        <div>
          <Heading level={2} uppercase>{t.ctaTitle}</Heading>
          <Text variant="lead" className="mt-4 text-muted-foreground">{t.ctaText}</Text>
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
