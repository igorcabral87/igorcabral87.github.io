// Cole aqui a URL do seu Google Apps Script (termina em /exec)
const URL_SCRIPT = "";
export async function send(tipo: "contato" | "briefing", dados: object) {
  if (!URL_SCRIPT) throw new Error("Formulário ainda não configurado");
  await fetch(URL_SCRIPT, { method: "POST", mode: "no-cors", body: JSON.stringify({ tipo, ...dados }) });
}
