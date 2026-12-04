/**
 * Anfrage-Empfänger für die Südafrika-Reisen von Premium Travel × Finest Travel Africa.
 * Speichert jede Anfrage in einer Google-Tabelle und schickt sie per E-Mail an das Reisebüro.
 *
 * Einrichtung: siehe Anleitung im Chat. Das Skript muss an eine Google-Tabelle gebunden sein
 * (Tabelle öffnen, Erweiterungen > Apps Script).
 */

const EMPFAENGER = "info@travel-reiseagentur.de";
const TABELLENBLATT = "Anfragen";

const REISEN = {
  "offen": "Noch offen",
  "wein-wale-wildblumen": "Wein, Wale und Wildblumen",
  "kap-bis-kariega": "Vom Kap bis Kariega",
  "kapstadt-garden-route-kruger": "Kap, Garden Route und Kruger",
  "golf-kap-und-kruger": "Golf am Kap und im Kruger-Gebiet",
  "golf-wein-safari-garden-route": "Golf, Wein und Safari an der Garden Route",
  "klassiker-garden-route-golf": "Klassiker der Garden Route, Golf-Gruppenreise",
  "golf-gruppe-oktober-2027": "Golf-Gruppenreise Oktober 2027",
  "leisure-gruppe-2027": "Leisure-Gruppenreise 2027",
};

const FELDER = [
  ["name", "Name", 120],
  ["email", "E-Mail", 160],
  ["phone", "Telefon", 60],
  ["reise", "Reise", 80],
  ["zeitraum", "Reisezeitraum", 160],
  ["personen", "Personen", 10],
  ["nachricht", "Nachricht", 3000],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const p = (e && e.parameter) || {};
    const d = {};
    FELDER.forEach(function (f) {
      d[f[0]] = String(p[f[0]] || "").replace(/\r/g, "").trim().slice(0, f[2]);
    });

    // Mindestangaben prüfen, sonst ignorieren (Spam-Schutz)
    if (!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) {
      return antwort("ignoriert");
    }
    d.reiseTitel = REISEN[d.reise] || d.reise || "Noch offen";

    speichern(d);
    mailen(d);
    return antwort("ok");
  } catch (err) {
    console.error(err);
    return antwort("fehler");
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

// Zum Testen im Editor ausführen: legt eine Beispielanfrage an und schickt die Mail.
function test() {
  const r = doPost({ parameter: {
    name: "Test Kunde", email: "test@example.com", phone: "0123 456789",
    reise: "golf-gruppe-oktober-2027", zeitraum: "Oktober 2027", personen: "11",
    nachricht: "Dies ist eine Testanfrage.",
  } });
  Logger.log(r.getContent());
}

function speichern(d) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let blatt = ss.getSheetByName(TABELLENBLATT);
  if (!blatt) {
    blatt = ss.insertSheet(TABELLENBLATT);
    blatt.appendRow(["Eingang", "Name", "E-Mail", "Telefon", "Reise", "Reisezeitraum", "Personen", "Nachricht", "Status"]);
    blatt.setFrozenRows(1);
  }
  blatt.appendRow([
    new Date(), sicher(d.name), sicher(d.email), sicher(d.phone), sicher(d.reiseTitel),
    sicher(d.zeitraum), sicher(d.personen), sicher(d.nachricht), "neu",
  ]);
}

// Verhindert, dass Eingaben in der Tabelle als Formel ausgeführt werden.
function sicher(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function mailen(d) {
  const tabelle = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  const betreff = "Anfrage: " + d.reiseTitel + " (" + d.name.replace(/[\r\n]/g, " ") + ")";
  const eingang = Utilities.formatDate(new Date(), "Europe/Berlin", "dd.MM.yyyy, HH:mm") + " Uhr";

  const zeilen = [
    ["Reise", d.reiseTitel],
    ["Reisezeitraum", d.zeitraum || "nicht angegeben"],
    ["Personen", d.personen || "nicht angegeben"],
    ["Name", d.name],
    ["E-Mail", d.email],
    ["Telefon", d.phone || "nicht angegeben"],
  ];

  const text = ["Neue Anfrage über die Südafrika-Seite (" + eingang + ")", ""]
    .concat(zeilen.map(function (z) { return z[0] + ": " + z[1]; }))
    .concat(["", "Nachricht:", d.nachricht || "(keine)", "", "Alle Anfragen: " + tabelle]).join("\n");

  const tr = zeilen.map(function (z, i) {
    const link = z[0] === "E-Mail" ? '<a href="mailto:' + esc(d.email) + '" style="color:#7a5a2a">' + esc(z[1]) + "</a>" : esc(z[1]);
    return '<tr><td style="padding:9px 16px 9px 0;color:#6b675d;width:130px;vertical-align:top;border-top:1px solid #e6dcc8">' + z[0] + "</td>" +
           '<td style="padding:9px 0;color:#26282a;border-top:1px solid #e6dcc8"><strong>' + link + "</strong></td></tr>";
  }).join("");

  const html =
    '<div style="background:#f5efe4;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:620px;margin:0 auto;background:#ffffff">' +
    '<div style="background:#2c4535;color:#ffffff;padding:20px 28px">' +
    '<div style="font-size:13px;opacity:.85">Neue Anfrage, Südafrika-Reisen</div>' +
    '<div style="font-size:21px;margin-top:4px">' + esc(d.reiseTitel) + "</div></div>" +
    '<div style="padding:24px 28px">' +
    '<table style="width:100%;border-collapse:collapse;font-size:15px">' + tr + "</table>" +
    '<div style="margin-top:22px;font-size:13px;color:#6b675d">Nachricht des Kunden</div>' +
    '<div style="margin-top:6px;padding:14px 16px;background:#f5efe4;border-left:3px solid #c79a4b;font-size:15px;line-height:1.55;color:#26282a;white-space:pre-wrap">' +
    esc(d.nachricht || "(keine Nachricht)") + "</div>" +
    '<div style="margin-top:26px"><a href="mailto:' + esc(d.email) + "?subject=" + encodeURIComponent("Ihre Anfrage: " + d.reiseTitel) +
    '" style="background:#2c4535;color:#ffffff;text-decoration:none;padding:12px 22px;font-size:15px;display:inline-block">Dem Kunden antworten</a></div>' +
    "</div>" +
    '<div style="padding:14px 28px;border-top:1px solid #e6dcc8;font-size:12px;color:#8a857a">Eingang: ' + eingang +
    ' &nbsp;|&nbsp; <a href="' + esc(tabelle) + '" style="color:#8a857a">Alle Anfragen in der Tabelle</a></div>' +
    "</div></div>";

  MailApp.sendEmail({
    to: EMPFAENGER,
    replyTo: d.email,
    subject: betreff,
    body: text,
    htmlBody: html,
    name: "Anfrageformular Südafrika",
  });
}

function antwort(status) {
  return ContentService.createTextOutput(JSON.stringify({ status: status }))
    .setMimeType(ContentService.MimeType.JSON);
}
