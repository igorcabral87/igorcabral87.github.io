export const SITE_URL = "https://igorcabral.com";

export function portfolioStructuredData(settings: { linkedin?: string | null; github?: string | null; instagram?: string | null } | null | undefined) {
  const sameAs = [settings?.linkedin, settings?.github, settings?.instagram].flatMap((value) => {
    if (!value) return [];
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:" ? [url.href] : [];
    } catch { return []; }
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: "Igor Cabral",
        url: SITE_URL,
        jobTitle: ["Graphic Designer", "Brand Designer", "Art Director"],
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Igor Cabral — Graphic Design & Art Direction",
        url: SITE_URL,
        inLanguage: ["en", "pt-BR"],
        publisher: { "@id": `${SITE_URL}/#person` },
      },
    ],
  };
}

/** Escape HTML delimiters so CMS values cannot terminate the metadata script. */
export function serializeStructuredData(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}