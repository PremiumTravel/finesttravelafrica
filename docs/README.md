# Premium Travel – Südafrika-Reisen mit Finest Travel Africa

Statische Seite der Premium Travel-Reiseagentur (Lufthansa City Center Hamburg), erreichbar unter https://finesttravelafrica.travel-reiseagentur.de/. Nur Anfrage, keine Online-Buchung.

## Auf GitHub veröffentlichen (GitHub Pages)
1. ZIP erst entpacken. GitHub packt ZIP-Dateien nicht selbst aus.
2. Im Repository "Add file" → "Upload files" und den Inhalt des Ordners hineinziehen (auch die Dateien CNAME und .nojekyll, falls sichtbar).
3. Settings → Pages → Source "Deploy from a branch", Branch main, Ordner "/ (root)".
4. Custom domain: finesttravelafrica.travel-reiseagentur.de (steht schon in der Datei CNAME). Danach "Enforce HTTPS" aktivieren.
5. DNS bei Strato: CNAME der Subdomain auf premiumtravel.github.io.

## Inhalt
- index.html – die komplette Seite (eine Datei)
- img/ – austauschbare Fotos (siehe docs/BILDER.md)
- robots.txt, llms.txt – Suchmaschinen und KI-Suche (aktuell gesperrt, siehe docs/SEO-GEO.md)
- docs/anfrage-script.gs – Google Apps Script für das Anfrageformular
