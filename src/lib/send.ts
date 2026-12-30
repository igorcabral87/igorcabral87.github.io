import { BRIEFING_QUESTIONS, briefingAnswerText } from "@/lib/briefing";

// Cole aqui a URL do seu Google Apps Script (termina em /exec)
const URL_SCRIPT = "";

export async function send(data: { lang: string; answers: Record<string, unknown> }) {
  if (!URL_SCRIPT) throw new Error("Formulário ainda não configurado");
  const campos = BRIEFING_QUESTIONS.map((q) => [q.pt.title, briefingAnswerText(q, data.answers[q.id], "pt")]);
  await fetch(URL_SCRIPT, { method: "POST", mode: "no-cors", body: JSON.stringify({ idioma: data.lang, campos }) });
}
