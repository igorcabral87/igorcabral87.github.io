import type { Lang } from "@/lib/i18n";

export type BriefingValue = string | string[];
type Copy = { title: string; hint?: string; placeholder?: string };
type Option = { value: string; en: string; pt: string };

export type BriefingQuestion = {
  id: string;
  kind: "text" | "long" | "single" | "multi";
  required: boolean;
  max: number;
  en: Copy;
  pt: Copy;
  options?: Option[];
};

/** Single source for the public form, server validation and the CMS answer labels. */
export const BRIEFING_QUESTIONS: BriefingQuestion[] = [
  {
    id: "name", kind: "text", required: true, max: 120,
    en: { title: "What's your name?", placeholder: "Your name" },
    pt: { title: "Qual é o seu nome?", placeholder: "Seu nome" },
  },
  {
    id: "city", kind: "text", required: true, max: 120,
    en: { title: "Which city are you in?", placeholder: "City, country" },
    pt: { title: "Em qual cidade você está?", placeholder: "Cidade, país" },
  },
  {
    id: "social", kind: "text", required: true, max: 255,
    en: { title: "What's your main social profile?", hint: "Instagram, LinkedIn or website.", placeholder: "@yourbrand" },
    pt: { title: "Qual é a sua principal rede social?", hint: "Instagram, LinkedIn ou site.", placeholder: "@suamarca" },
  },
  {
    id: "contact", kind: "text", required: true, max: 255,
    en: { title: "What's the best way to reach you?", hint: "Email or WhatsApp.", placeholder: "you@example.com" },
    pt: { title: "Qual é o melhor contato para falar com você?", hint: "E-mail ou WhatsApp.", placeholder: "voce@exemplo.com" },
  },
  {
    id: "brand", kind: "text", required: true, max: 255,
    en: { title: "What's the name of your brand or business?", placeholder: "Brand name" },
    pt: { title: "Qual é o nome da sua marca ou empresa?", placeholder: "Nome da marca" },
  },
  {
    id: "about", kind: "long", required: true, max: 2000,
    en: { title: "What does it do?", hint: "Products, services and how long it has existed." },
    pt: { title: "O que ela faz?", hint: "Produtos, serviços e há quanto tempo existe." },
  },
  {
    id: "services", kind: "multi", required: true, max: 0,
    en: { title: "What do you need?", hint: "Choose as many as you like." },
    pt: { title: "Do que você precisa?", hint: "Escolha quantas opções quiser." },
    options: [
      { value: "brand_identity", en: "Brand identity", pt: "Identidade visual" },
      { value: "art_direction", en: "Art direction", pt: "Direção de arte" },
      { value: "social_media", en: "Social media content", pt: "Conteúdo para redes sociais" },
      { value: "packaging", en: "Packaging", pt: "Embalagem" },
      { value: "other", en: "Something else", pt: "Outra coisa" },
    ],
  },
  {
    id: "goal", kind: "long", required: true, max: 2000,
    en: { title: "What do you want to achieve with this project?" },
    pt: { title: "O que você quer alcançar com este projeto?" },
  },
  {
    id: "audience", kind: "long", required: false, max: 2000,
    en: { title: "Who is your audience?", hint: "Age, interests, where they are." },
    pt: { title: "Quem é o seu público?", hint: "Idade, interesses, onde está." },
  },
  {
    id: "personality", kind: "long", required: false, max: 2000,
    en: { title: "How should your brand feel?", hint: "Three to five words work well." },
    pt: { title: "Como a sua marca deve ser percebida?", hint: "Três a cinco palavras já ajudam." },
  },
  {
    id: "references", kind: "long", required: false, max: 2000,
    en: { title: "Any brands or references you admire?", hint: "Names or links." },
    pt: { title: "Há marcas ou referências que você admira?", hint: "Nomes ou links." },
  },
  {
    id: "deadline", kind: "single", required: true, max: 0,
    en: { title: "When do you need it?" },
    pt: { title: "Para quando você precisa?" },
    options: [
      { value: "asap", en: "As soon as possible", pt: "O quanto antes" },
      { value: "one_month", en: "Within 1 month", pt: "Em até 1 mês" },
      { value: "two_three_months", en: "In 2–3 months", pt: "Em 2 a 3 meses" },
      { value: "flexible", en: "No fixed date", pt: "Sem data definida" },
    ],
  },
  {
    id: "budget", kind: "text", required: false, max: 255,
    en: { title: "Do you have a budget in mind?" },
    pt: { title: "Você tem um orçamento em mente?" },
  },
  {
    id: "extra", kind: "long", required: false, max: 2000,
    en: { title: "Anything else I should know?" },
    pt: { title: "Algo mais que eu deva saber?" },
  },
];

export function isBriefingAnswered(value: BriefingValue | undefined) {
  return Array.isArray(value) ? value.length > 0 : !!value?.trim();
}

/** Readable answer for the CMS (English option labels). */
export function briefingAnswerText(question: BriefingQuestion, value: unknown, lang: Lang = "en") {
  const label = (v: unknown) => question.options?.find((o) => o.value === v)?.[lang] ?? String(v ?? "");
  return Array.isArray(value) ? value.map(label).join(", ") : label(value);
}

/** Validates a submission; throws when a required answer is missing or any answer is invalid. */
export function validateBriefing(input: unknown) {
  if (!input || typeof input !== "object") throw new Error("Invalid briefing");
  const raw = input as { lang?: unknown; answers?: unknown; trap?: unknown };
  const source = (raw.answers && typeof raw.answers === "object" ? raw.answers : {}) as Record<string, unknown>;
  const answers: Record<string, BriefingValue> = {};

  for (const q of BRIEFING_QUESTIONS) {
    const value = source[q.id];
    let clean: BriefingValue | undefined;
    if (q.kind === "multi" || q.kind === "single") {
      const allowed = new Set(q.options?.map((o) => o.value));
      if (q.kind === "multi") {
        const list = Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === "string" && allowed.has(v)))] : [];
        if (list.length) clean = list;
      } else if (typeof value === "string" && allowed.has(value)) clean = value;
    } else if (typeof value === "string") {
      const text = value.trim();
      if (text.length > q.max) throw new Error(`Answer too long: ${q.id}`);
      if (text) clean = text;
    }
    if (clean === undefined) {
      if (q.required) throw new Error(`Missing answer: ${q.id}`);
      continue;
    }
    answers[q.id] = clean;
  }

  const { name, city, social, ...rest } = answers;
  return {
    lang: raw.lang === "pt" ? ("pt" as const) : ("en" as const),
    trap: typeof raw.trap === "string" ? raw.trap.slice(0, 200) : "",
    name: name as string,
    city: city as string,
    social: social as string,
    answers: rest,
  };
}
