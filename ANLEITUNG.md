# Lager Rettungsdienst – Online-Test einrichten (Google + GitHub Pages)

Dauer: ca. 30 Minuten. Du brauchst: dein Google-Konto und ein kostenloses GitHub-Konto.

**Ergebnis:** Eine Webadresse wie `https://deinname.github.io/lager-rd/`, die auf iPhone, Android und PC läuft. Alle Geräte teilen denselben Bestand, und man kann per Kamera QR-Codes scannen. Die Daten liegen in einer Google-Tabelle in deinem Konto.

> **Nur zum Testen.** Keine Patientendaten (die App speichert ohnehin keine). Für den echten Betrieb später auf die Dienst-Infrastruktur (Microsoft 365) umziehen.

---

## Teil 1 – Google: der gemeinsame Speicher (ca. 10 Min.)

1. **Tabelle anlegen:** <https://sheets.new> öffnen. Die Tabelle oben links z. B. „Lager RD Daten“ nennen.
2. **Skript einfügen:** Menü **Erweiterungen → Apps Script**. Im Editor alles löschen, was dort steht, und den kompletten Inhalt der Datei **`Code.gs`** einfügen. Dann auf **Speichern** (Diskette) klicken.
3. **Zugangscode festlegen:** Links das Zahnrad **Projekteinstellungen** öffnen und ganz unten **Skripteigenschaft hinzufügen** wählen:
   - Eigenschaft: `ZUGANGSCODE`
   - Wert: ein Code, den die Kollegen einmalig eingeben, z. B. `Hemmoor-Lager-2027` (nicht zu einfach)
   - **Skripteigenschaften speichern**
4. **Prüfen (optional):** Zurück zum Editor (Symbol `< >`), oben die Funktion **einrichtungPruefen** wählen und **Ausführen**. Beim ersten Mal fragt Google nach Berechtigungen: *Zugriff überprüfen → dein Konto → Erweitert → „… (unsicher) öffnen“ → Zulassen*. Das ist normal bei eigenen Skripten. Im Protokoll sollte „Alles bereit“ stehen.
5. **Als Web-App bereitstellen:** Oben rechts **Bereitstellen → Neue Bereitstellung**.
   - Typ (Zahnrad): **Web-App**
   - Beschreibung: „Lager“
   - Ausführen als: **Ich**
   - Zugriff: **Jeder**. Das ist nötig, damit Handys ohne Google-Anmeldung speichern können. Geschützt wird über den Zugangscode.
   - **Bereitstellen** → die **Web-App-URL** kopieren (endet auf `/exec`).

> Wenn du später `Code.gs` änderst: **Bereitstellen → Bereitstellungen verwalten → Bearbeiten (Stift) → Version: Neue Version → Bereitstellen.** Die URL bleibt gleich.

---

## Teil 2 – Die Adresse in die App eintragen (1 Min.)

Die Datei **`config.js`** mit dem Editor öffnen (Rechtsklick → Öffnen mit → Editor) und die URL zwischen die Anführungszeichen setzen:

```js
window.LAGER_SYNC_URL = 'https://script.google.com/macros/s/……/exec';
```

Speichern.

---

## Teil 3 – GitHub Pages: die App ins Netz stellen (ca. 10 Min.)

1. Auf <https://github.com> ein kostenloses Konto anlegen (falls noch keins da ist).
2. Oben rechts **+ → New repository**:
   - Name: `lager-rd`
   - **Public**. GitHub Pages ist im kostenlosen Konto nur für öffentliche Repositories möglich. Sichtbar ist dann nur die App selbst (Artikelliste und Programm), **nicht** eure Daten. Die liegen geschützt in der Google-Tabelle.
   - **Create repository**
3. Auf der leeren Seite den Link **„uploading an existing file“** anklicken und **alle Dateien aus diesem Ordner** hineinziehen: `index.html`, `config.js`, `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`.
   (`Code.gs` und diese Anleitung müssen nicht mit hoch.) → **Commit changes**.
4. **Settings → Pages**: Bei „Branch“ **main** und **/(root)** wählen → **Save**.
5. Nach 1–2 Minuten erscheint oben die Adresse, z. B. `https://deinname.github.io/lager-rd/`.

---

## Teil 4 – Auf den Handys einrichten (je 1 Min.)

1. Die Adresse im Browser öffnen: **iPhone in Safari**, Android in Chrome.
2. **Zugangscode** eingeben (aus Teil 1, Schritt 3). Er wird auf dem Gerät gespeichert.
3. Als App auf den Startbildschirm legen:
   - **iPhone:** Teilen-Symbol → **Zum Home-Bildschirm**
   - **Android:** Menü ⋮ → **App installieren** / **Zum Startbildschirm hinzufügen**
4. Beim ersten **QR scannen** fragt das Handy nach der Kamera → **Erlauben**.

Oben in der App steht der Status:
- **● Gemeinsam gespeichert · 14:32** – alles abgeglichen
- **● Offline – 2 Änderungen warten** – kein Netz, wird automatisch nachgeholt
- **● Speicher-Fehler (Zugangscode)** – Code falsch oder geändert, wird neu abgefragt

Die Geräte gleichen sich etwa alle 20 Sekunden ab, außerdem sofort nach jeder Buchung und beim Öffnen der App.

---

## Gut zu wissen

- **Wachenleiter-PIN, Lösch-PIN und Notfall-Code** gelten für alle Geräte gemeinsam. Der Standortname wird pro Gerät eingestellt.
- **Vorhandene Testdaten vom PC übernehmen:** Am PC in der alten Datei „Sicherung speichern“, dann in der Online-App als Wachenleiter „Sicherung laden“. Das ersetzt den gemeinsamen Stand auf **allen** Geräten.
- **„Alles zurücksetzen“** löscht ebenfalls auf **allen** Geräten.
- **Zugangscode ändern:** In den Skripteigenschaften den Wert ändern. Alle Geräte fragen dann den neuen Code ab.
- **In die Daten schauen:** Die Google-Tabelle, Blatt „Daten“: eine Zeile pro Buchung, Inventurzahl, Verfallsdatum usw. Bitte dort nichts von Hand ändern.
- **Neue App-Version:** Neue `index.html` bei GitHub hochladen (gleiches Vorgehen wie Teil 3, Schritt 3). Die Handys holen sie beim nächsten Öffnen automatisch. `config.js` nicht überschreiben.
