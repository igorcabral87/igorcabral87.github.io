import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "pt";
const STORAGE_KEY = "ic-portfolio-lang";

const en = {
  homeAria: "Igor Cabral — home",
  switchEn: "Switch to English",
  switchPt: "Mudar para Português",
  heroTitle: "GRAPHIC DESIGNER, BRAND DESIGNER & ART DIRECTOR",
  heroWords: ["GRAPHIC DESIGNER", "BRAND DESIGNER", "ART DIRECTOR"],
  badgeArtDirection: "Art Direction",
  badgeBrandDesign: "Brand Design",
  works: "Works",
  experience: "Experience",
  about: "About",
  letsTalk: "LET'S TALK?",
  ctaTitle: "Have a project in mind?",
  ctaText: "Answer a few questions and tell me about your brand.",
  ctaButton: "Start briefing",
  name: "Name",
  email: "Email",
  message: "Message",
  namePh: "Your name",
  emailPh: "you@example.com",
  messagePh: "Tell me about your project",
  send: "Send message",
  sending: "Sending...",
  sent: "Message sent! I’ll get back to you soon.",
  formError: "Check the fields and try again.",
  rights: "© 2026 Igor Cabral. All rights reserved.",
  maintenanceBadge: "Maintenance",
  maintenanceTitle: "I'll be right back",
  maintenanceText: "I'm making a quick update. Please check back soon.",
  projectNotFound: "Project not found",
  goBack: "Go back",
  allProjects: "← All projects",
  client: "Client",
  year: "Year",
  discipline: "Discipline",
  imageN: "image",
  nextProject: "Next project",
  prevProject: "Previous project",
  viewCase: "View case ↗",
  closeLb: "Close",
  artDirServices: "Freelance art direction",
  blog: "Blog",
  blogTitle: "Design & Art Direction",
  blogLead: "Project notes, ideas and perspectives on graphic design, brand identity and art direction.",
  blogRead: "Read article",
  blogEmpty: "New articles coming soon",
  blogNoPage: "No articles on this page",
  blogPages: "Blog pagination",
  blogPage: "Page",
  blogPrevious: "Previous",
  blogNext: "Next",
  blogBack: "← All articles",
  blogMissing: "Article not found",
  blogHome: "Home",
  blogBreadcrumb: "Breadcrumb",
  blogFeatured: "Featured article",
  blogLatest: "More to explore",
  blogContents: "In this article",
  blogReading: "min read",
  blogProjectLead: "A new identity starts with a conversation.",
  // Briefing page
  bBadge: "Project briefing",
  bIntroTitle: "Let's start your project",
  bIntroLead: "A few short questions about you, your brand and what you need. One at a time.",
  bStart: "Start",
  bNext: "Next",
  bBack: "Back",
  bSubmit: "Send briefing",
  bSending: "Sending...",
  bOptional: "optional",
  bRequired: "Please answer this question to continue.",
  bError: "Could not send the briefing. Please try again.",
  bEnterHint: "or press Enter ↵",
  bEnterHintLong: "Enter ↵ to continue · Shift + Enter for a new line",
  bProgress: "Briefing progress",
  bDoneTitle: "Briefing sent",
  bDoneText: "Thank you! Your answers were received.",
  // Art direction services page
  sAvailable: "Available for freelance projects",
  sTitle: "FREELANCE ART DIRECTOR",
  sLead:
    "I help brands and agencies turn ideas into strong visual directions — as a freelance art director working from Brazil with clients worldwide.",
  sWhat: "What I do",
  sHow: "How we work",
  sStart: "Start a project",
  sStartLead: "Tell me about your brand and what you need — I’ll reply with how I can help.",
  sBrief: "Send a brief",
  sNote:
    "Every project starts with a short conversation. Freelance engagements are available for brand identity, campaign art direction and ongoing visual design support.",
  sBack: "← Back to home",
  services: [
    { title: "Art Direction", body: "Concept and visual leadership for campaigns, launches and brand moments — from the first moodboard to final delivery." },
    { title: "Brand Identity", body: "Logos, visual systems and guidelines that give a brand a clear, ownable face across every touchpoint." },
    { title: "Visual Design", body: "Key visuals, layouts and asset design for print and digital, executed with attention to craft and detail." },
  ],
  steps: [
    { title: "01 — Brief", body: "We talk about your goals, audience and references to define the direction before anything is drawn." },
    { title: "02 — Direction", body: "You receive a clear creative route with visual references and rationale, so decisions are made together." },
    { title: "03 — Craft", body: "The approved direction is executed and refined, with review rounds until every detail feels right." },
  ],
};

type Dict = typeof en;

const pt: Dict = {
  homeAria: "Igor Cabral — início",
  switchEn: "Switch to English",
  switchPt: "Mudar para Português",
  heroTitle: "DESIGNER GRÁFICO, DESIGNER DE MARCAS & DIRETOR DE ARTE",
  heroWords: ["DESIGNER GRÁFICO", "DESIGNER DE MARCAS", "DIRETOR DE ARTE"],
  badgeArtDirection: "Direção de Arte",
  badgeBrandDesign: "Design de Marca",
  works: "Projetos",
  experience: "Experiência",
  about: "Sobre",
  letsTalk: "VAMOS CONVERSAR?",
  ctaTitle: "Tem um projeto em mente?",
  ctaText: "Responda algumas perguntas e me conte sobre a sua marca.",
  ctaButton: "Começar briefing",
  name: "Nome",
  email: "E-mail",
  message: "Mensagem",
  namePh: "Seu nome",
  emailPh: "voce@exemplo.com",
  messagePh: "Conte-me sobre o seu projeto",
  send: "Enviar mensagem",
  sending: "Enviando...",
  sent: "Mensagem enviada! Responderei em breve.",
  formError: "Verifique os campos e tente novamente.",
  rights: "© 2026 Igor Cabral. Todos os direitos reservados.",
  maintenanceBadge: "Manutenção",
  maintenanceTitle: "Volto em breve",
  maintenanceText: "Estou fazendo uma atualização rápida. Por favor, volte em instantes.",
  projectNotFound: "Projeto não encontrado",
  goBack: "Voltar",
  allProjects: "← Todos os projetos",
  client: "Cliente",
  year: "Ano",
  discipline: "Disciplina",
  imageN: "imagem",
  nextProject: "Próximo projeto",
  prevProject: "Projeto anterior",
  viewCase: "Ver case ↗",
  closeLb: "Fechar",
  artDirServices: "Direção de arte freelance",
  blog: "Blog",
  blogTitle: "Design & Direção de Arte",
  blogLead: "Notas de projetos, ideias e perspectivas sobre design gráfico, identidade visual e direção de arte.",
  blogRead: "Ler artigo",
  blogEmpty: "Novos artigos em breve",
  blogNoPage: "Nenhum artigo nesta página",
  blogPages: "Paginação do blog",
  blogPage: "Página",
  blogPrevious: "Anterior",
  blogNext: "Próxima",
  blogBack: "← Todos os artigos",
  blogMissing: "Artigo não encontrado",
  blogHome: "Início",
  blogBreadcrumb: "Caminho da página",
  blogFeatured: "Artigo em destaque",
  blogLatest: "Mais para explorar",
  blogContents: "Neste artigo",
  blogReading: "min de leitura",
  blogProjectLead: "Uma nova identidade começa com uma conversa.",
  bBadge: "Briefing do projeto",
  bIntroTitle: "Vamos começar o seu projeto",
  bIntroLead: "Algumas perguntas rápidas sobre você, sua marca e o que você precisa. Uma de cada vez.",
  bStart: "Começar",
  bNext: "Próxima",
  bBack: "Voltar",
  bSubmit: "Enviar briefing",
  bSending: "Enviando...",
  bOptional: "opcional",
  bRequired: "Responda a esta pergunta para continuar.",
  bError: "Não foi possível enviar o briefing. Tente novamente.",
  bEnterHint: "ou pressione Enter ↵",
  bEnterHintLong: "Enter ↵ para continuar · Shift + Enter para nova linha",
  bProgress: "Progresso do briefing",
  bDoneTitle: "Briefing enviado",
  bDoneText: "Obrigado! Suas respostas foram recebidas.",
  sAvailable: "Disponível para projetos freelance",
  sTitle: "DIRETOR DE ARTE FREELANCER",
  sLead:
    "Ajudo marcas e agências a transformar ideias em direções visuais fortes — como diretor de arte freelancer, trabalhando do Brasil com clientes do mundo todo.",
  sWhat: "O que eu faço",
  sHow: "Como trabalhamos",
  sStart: "Comece um projeto",
  sStartLead: "Conte-me sobre a sua marca e do que você precisa — responderei mostrando como posso ajudar.",
  sBrief: "Enviar um briefing",
  sNote:
    "Todo projeto começa com uma conversa rápida. Há disponibilidade para trabalhos freelance de identidade de marca, direção de arte de campanhas e suporte contínuo em design visual.",
  sBack: "← Voltar ao início",
  services: [
    { title: "Direção de Arte", body: "Conceito e liderança visual para campanhas, lançamentos e momentos de marca — do primeiro moodboard à entrega final." },
    { title: "Identidade de Marca", body: "Logotipos, sistemas visuais e manuais que dão à marca uma cara clara e própria em todos os pontos de contato." },
    { title: "Design Visual", body: "Key visuals, layouts e criação de peças para impresso e digital, executados com cuidado e atenção aos detalhes." },
  ],
  steps: [
    { title: "01 — Briefing", body: "Conversamos sobre seus objetivos, público e referências para definir a direção antes de qualquer desenho." },
    { title: "02 — Direção", body: "Você recebe um caminho criativo claro, com referências visuais e justificativas, para que as decisões sejam tomadas juntos." },
    { title: "03 — Execução", body: "A direção aprovada é executada e refinada, com rodadas de revisão até que cada detalhe esteja certo." },
  ],
};

const dicts: Record<Lang, Dict> = { en, pt };

const CATEGORY_PT: Record<string, string> = {
  branding: "Identidade Visual",
  "digital design": "Design Digital",
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: Dict };
const LanguageContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: en });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "pt" || saved === "en") setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(STORAGE_KEY, l);
  }, []);

  return <LanguageContext.Provider value={{ lang, setLang, t: dicts[lang] }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}

/** Picks the Portuguese value when PT is active and it exists; otherwise falls back to English. */
export function pick(lang: Lang, enValue: string, ptValue?: string | null) {
  return lang === "pt" && ptValue?.trim() ? ptValue : enValue;
}

export function categoryLabel(lang: Lang, category: string) {
  return lang === "pt" ? CATEGORY_PT[category.toLowerCase()] ?? category : category;
}
