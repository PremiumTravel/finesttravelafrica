# SEO und GEO: Stand und Livegang

## Schon eingebaut
- Titel und Beschreibung pro Seite (Start, 3 Kategorien, 8 Reisen, Anfrage, Impressum, Datenschutz)
- Canonical, Open Graph und Twitter-Card (Vorschau bei WhatsApp, LinkedIn, Facebook), Bild: img/og.jpg
- Strukturierte Daten (JSON-LD): TravelAgency (Premium Travel, Hamburg), WebSite, ItemList je Kategorie, TouristTrip mit Etappen und "ab"-Preis je Reise
- Geo-Tags (geo.region DE-HH, Hamburg, Koordinaten), Sprache de-DE
- noscript-Text mit allen Reisen für Crawler ohne JavaScript
- GEO (KI-Suche): llms.txt mit sachlicher Zusammenfassung und Kontakt

## Aktuell gesperrt (bewusst)
Die Seite steht auf noindex, ebenso robots.txt. Zum Livegang:
1. In src/seo.ts INDEXING auf true setzen und neu bauen
2. robots.txt ersetzen (Subdomain-Adresse: finesttravelafrica.travel-reiseagentur.de) durch "User-agent: *" und "Allow: /"

## Wichtige Einschränkung
Die Reisen laufen über #-Adressen (z. B. /#kap-bis-kariega). Google wertet alles nach dem # nicht als eigene Seite. Für gute Platzierungen einzelner Reisen braucht jede Reise eine echte Adresse (z. B. /reisen/kap-bis-kariega/). Das geht mit vorab erzeugten HTML-Seiten, ein größerer Schritt.
