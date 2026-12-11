/**
 * Lager Rettungsdienst – gemeinsamer Speicher (Google Apps Script)
 *
 * Einrichtung (Kurzfassung, Details in ANLEITUNG.md):
 *  1. Google-Tabelle anlegen, Erweiterungen > Apps Script, diesen Code einfügen, speichern.
 *  2. Projekteinstellungen > Skripteigenschaften: ZUGANGSCODE = <euer Code>
 *  3. Bereitstellen > Neue Bereitstellung > Web-App, Ausführen als: Ich, Zugriff: Jeder.
 *  4. Die Web-App-URL (endet auf /exec) in config.js der App eintragen.
 *
 * Gespeichert wird im Tabellenblatt „Daten“: eine Zeile je Datensatz
 * (Schlüssel | Inhalt als JSON | Zeitstempel Gerät | Zeitstempel Server).
 * Gelöschte Datensätze bleiben als leere Zeile stehen, damit alle Geräte das Löschen mitbekommen.
 */

var SHEET_NAME = 'Daten';
var HEADER = ['Schluessel', 'Inhalt', 'Geaendert_Geraet', 'Geaendert_Server'];

function doGet() {
  return out_({ ok: true, app: 'lagerRD' });
}

function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (err) { return out_({ error: 'bad_request' }); }
  var code = PropertiesService.getScriptProperties().getProperty('ZUGANGSCODE');
  if (!code) return out_({ error: 'not_configured' });
  if (String(req.code || '') !== code) return out_({ error: 'code' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return out_({ error: 'busy' });
  try {
    var sh = sheet_();
    var last = sh.getLastRow();
    var vals = last > 1 ? sh.getRange(2, 1, last - 1, 4).getValues() : [];
    var rows = vals.map(function (r) { return { k: String(r[0]), v: String(r[1]), t: Number(r[2]) || 0, s: Number(r[3]) || 0 }; });
    var before = rows.length;
    var res = applySync(rows, req, Date.now());
    if (res.dirty.length) {
      // nur geänderte Zeilen schreiben
      res.dirty.forEach(function (i) {
        var r = rows[i];
        sh.getRange(i + 2, 1, 1, 4).setValues([[r.k, r.v, r.t, r.s]]);
      });
    }
    return out_(res.out);
  } finally {
    lock.releaseLock();
  }
}

/** Reine Logik (ohne Google-Dienste), damit sie auch außerhalb getestet werden kann. */
function applySync(rows, req, now) {
  var idx = {};
  for (var i = 0; i < rows.length; i++) idx[rows[i].k] = i;
  var dirty = {};
  var changes = Array.isArray(req.changes) ? req.changes : [];
  for (var c = 0; c < changes.length && c < 5000; c++) {
    var ch = changes[c];
    if (!ch || typeof ch.k !== 'string' || ch.k.length > 200) continue;
    if (ch.k === 'cfg/dev') continue; // geräteeigene Einstellungen nie zentral speichern
    var v = ch.v == null ? '' : JSON.stringify(ch.v);
    if (v.length > 45000) continue; // Zellgrenze von Google Tabellen
    var t = Number(ch.t) || now;
    var j = idx[ch.k];
    if (j === undefined) {
      rows.push({ k: ch.k, v: v, t: t, s: now });
      idx[ch.k] = rows.length - 1;
      dirty[rows.length - 1] = 1;
    } else if (t >= rows[j].t && rows[j].v !== v) {
      rows[j] = { k: ch.k, v: v, t: t, s: now };
      dirty[j] = 1;
    }
  }
  var since = Number(req.since) || 0;
  var outChanges = [];
  for (var r = 0; r < rows.length; r++) {
    if (rows[r].s > since) outChanges.push({ k: rows[r].k, v: rows[r].v === '' ? null : JSON.parse(rows[r].v), t: rows[r].t });
  }
  // now-1: Datensätze mit exakt gleichem Zeitstempel werden beim nächsten Mal sicher nochmal geliefert
  return { out: { ok: true, now: now - 1, changes: outChanges }, dirty: Object.keys(dirty).map(Number) };
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.getRange(1, 1, 1, 4).setValues([HEADER]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

/** Optional im Editor ausführen: legt das Tabellenblatt an und prüft, ob ein Zugangscode gesetzt ist. */
function einrichtungPruefen() {
  sheet_();
  var code = PropertiesService.getScriptProperties().getProperty('ZUGANGSCODE');
  Logger.log(code ? 'Zugangscode ist gesetzt (' + code.length + ' Zeichen). Alles bereit.' : 'ACHTUNG: Skripteigenschaft ZUGANGSCODE fehlt noch.');
}
