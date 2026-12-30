// Cole em: Planilha Google > Extensões > Apps Script
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (!Array.isArray(d.campos)) return ContentService.createTextOutput("ignorado");
  const seguro = (v) => (/^[=+\-@]/.test(v) ? "'" + v : String(v));
  const planilha = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (planilha.getLastRow() === 0) {
    planilha.appendRow(["Data", "Idioma"].concat(d.campos.map((c) => c[0])));
    planilha.setFrozenRows(1);
  }
  planilha.appendRow([new Date(), seguro(d.idioma)].concat(d.campos.map((c) => seguro(c[1]))));
  const texto = d.campos.map((c) => c[0] + "\n" + (c[1] || "(sem resposta)")).join("\n\n");
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "Novo briefing do site", texto);
  return ContentService.createTextOutput("ok");
}
