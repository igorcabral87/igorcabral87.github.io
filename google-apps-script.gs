// Cole em: Planilha Google > Extensões > Apps Script
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const texto = JSON.stringify(d, null, 2);
  const seguro = (v) => (/^[=+\-@]/.test(v) ? "'" + v : v);
  SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    .appendRow([new Date(), seguro(String(d.tipo)), seguro(String(d.name || "")), texto]);
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), "Novo " + d.tipo + " do site", texto);
  return ContentService.createTextOutput("ok");
}
