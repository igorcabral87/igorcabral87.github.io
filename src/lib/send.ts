import { BRIEFING_QUESTIONS, briefingAnswerText } from "@/lib/briefing";

// Endereço do Google Apps Script que grava o briefing na planilha e envia o e-mail
const URL_SCRIPT = "https://script.google.com/macros/s/AKfycbyRdQ2vbP1Y8zuuMS_xt85JAjuA5GpeNSokPmQQ_DoMpWXuIzYPl24d9CSI4G0ozawdwg/exec";

export async function send(data: { lang: string; answers: Record<string, unknown> }) {
  if (!URL_SCRIPT) throw new Error("Formulário ainda não configurado");
  const campos = BRIEFING_QUESTIONS.map((q) => [q.pt.title, briefingAnswerText(q, data.answers[q.id], "pt")]);
  await fetch(URL_SCRIPT, { method: "POST", mode: "no-cors", body: JSON.stringify({ idioma: data.lang, campos }) });
}
