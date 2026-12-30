import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Badge, Button, Heading, Input, Text, Textarea } from "@/design-system/my-cozy-library-7c7fd7";
import { SiteHeader } from "@/components/site/SiteHeader";
import { BRIEFING_QUESTIONS, isBriefingAnswered, type BriefingValue } from "@/lib/briefing";
import { send as enviar } from "@/lib/send";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/briefing")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Project Briefing — Igor Cabral" },
      { name: "description", content: "Answer a few short questions about your brand and project to start working with Igor Cabral." },
      { property: "og:title", content: "Project Briefing — Igor Cabral" },
      { property: "og:description", content: "A short guided briefing for brand identity and art direction projects with Igor Cabral." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BriefingPage,
});

const ease = [0.22, 1, 0.36, 1] as const;
const total = BRIEFING_QUESTIONS.length;

function BriefingPage() {
  const { lang, t } = useLanguage();
  const send = async ({ data }: { data: any }) => { if (!data.trap) await enviar("briefing", data); };
  // -1 = welcome, 0..total-1 = questions, total = thank you
  const [step, setStep] = useState(-1);
  const [values, setValues] = useState<Record<string, BriefingValue>>({});
  const [trap, setTrap] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const q = step >= 0 && step < total ? BRIEFING_QUESTIONS[step] : undefined;
  const value = q ? values[q.id] : undefined;

  function setValue(v: BriefingValue) {
    if (!q) return;
    setError(null);
    setValues((old) => ({ ...old, [q.id]: v }));
  }

  async function next() {
    if (!q || sending) return;
    if (q.required && !isBriefingAnswered(value)) return setError(t.bRequired);
    if (step < total - 1) return setStep(step + 1);
    setSending(true);
    setError(null);
    try {
      await send({ data: { lang, answers: values, trap } });
      setStep(total);
    } catch {
      setError(t.bError);
    }
    setSending(false);
  }

  function back() {
    setError(null);
    setStep(step - 1);
  }

  const copy = q?.[lang];
  const selected = Array.isArray(value) ? value : value ? [value] : [];

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-6 pb-16 pt-40">
        <h1 className="sr-only">{t.bBadge}</h1>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -32 }}
            transition={{ duration: 0.35, ease }}
          >
            {step === -1 && (
              <div>
                <Badge variant="lime">{t.bBadge}</Badge>
                <Heading level={2} uppercase className="mt-6">{t.bIntroTitle}</Heading>
                <Text variant="lead" className="mt-6 text-muted-foreground">{t.bIntroLead}</Text>
                <Button size="lg" className="mt-10" onClick={() => setStep(0)}>{t.bStart}</Button>
              </div>
            )}

            {q && copy && (
              <form
                onSubmit={(e) => { e.preventDefault(); void next(); }}
                noValidate
              >
                <div className="flex items-center gap-4">
                  <Text variant="caption" aria-hidden>
                    {String(step + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
                  </Text>
                  <div
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={step + 1}
                    aria-label={t.bProgress}
                    className="h-1 flex-1 overflow-hidden rounded-pill bg-surface-raised"
                  >
                    <motion.div
                      className="h-full w-full origin-left bg-accent-yellow"
                      initial={false}
                      animate={{ scaleX: (step + 1) / total }}
                      transition={{ duration: 0.4, ease }}
                    />
                  </div>
                </div>

                <Heading level={2} className="mt-8" id="briefing-question">
                  {copy.title}
                  {!q.required && <span className="text-muted-foreground"> ({t.bOptional})</span>}
                </Heading>
                {copy.hint && <Text variant="muted" className="mt-3">{copy.hint}</Text>}

                <div className="mt-8">
                  {q.kind === "text" && (
                    <Input
                      autoFocus
                      aria-labelledby="briefing-question"
                      value={typeof value === "string" ? value : ""}
                      maxLength={q.max}
                      placeholder={copy.placeholder}
                      invalid={!!error}
                      onChange={(e) => setValue(e.target.value)}
                    />
                  )}
                  {q.kind === "long" && (
                    <Textarea
                      autoFocus
                      aria-labelledby="briefing-question"
                      rows={5}
                      value={typeof value === "string" ? value : ""}
                      maxLength={q.max}
                      placeholder={copy.placeholder}
                      invalid={!!error}
                      onChange={(e) => setValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void next(); }
                      }}
                    />
                  )}
                  {(q.kind === "single" || q.kind === "multi") && (
                    <div role="group" aria-labelledby="briefing-question" className="flex flex-wrap gap-3">
                      {q.options?.map((o) => {
                        const on = selected.includes(o.value);
                        return (
                          <Button
                            key={o.value}
                            size="lg"
                            variant={on ? "primary" : "outline"}
                            aria-pressed={on}
                            onClick={() =>
                              setValue(
                                q.kind === "single"
                                  ? o.value
                                  : on ? selected.filter((v) => v !== o.value) : [...selected, o.value],
                              )
                            }
                          >
                            {o[lang]}
                          </Button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Hidden from people; bots that fill it are ignored by the server. */}
                <input
                  type="text"
                  name="company_url"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden
                  className="hidden"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                />

                {error && <Text role="alert" className="mt-4 text-destructive">{error}</Text>}

                <div className="mt-10 flex flex-wrap items-center gap-3">
                  <Button type="submit" size="lg" disabled={sending}>
                    {step === total - 1 ? (sending ? t.bSending : t.bSubmit) : t.bNext}
                  </Button>
                  <Button variant="ghost" size="lg" onClick={back} disabled={sending}>{t.bBack}</Button>
                  {(q.kind === "text" || q.kind === "long") && (
                    <Text variant="caption" className="hidden sm:block">{q.kind === "long" ? t.bEnterHintLong : t.bEnterHint}</Text>
                  )}
                </div>
              </form>
            )}

            {step === total && (
              <div>
                <Badge variant="lime">{t.bBadge}</Badge>
                <Heading level={2} uppercase className="mt-6">{t.bDoneTitle}</Heading>
                <Text variant="lead" className="mt-6 text-muted-foreground">{t.bDoneText}</Text>
                <Link to="/" className="mt-10 inline-block">
                  <Button variant="outline" size="lg" tabIndex={-1}>{t.sBack}</Button>
                </Link>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
