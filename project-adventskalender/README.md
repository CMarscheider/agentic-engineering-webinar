# Adventskalender-Quiz

Digitaler Adventskalender mit 24 Türchen. Hinter jedem Türchen wartet eine weihnachtliche Aufgabe; erst wenn sie gelöst ist, wird das nächste Türchen spielbar. Türchen 24 löst das große Finale aus.

## Starten

```bash
cd project-adventskalender
npm install
npm run dev
```

Danach im Browser öffnen: <http://localhost:5173>

### Tests und Produktions-Build

```bash
npm test
npm run build
```

## Spielablauf

- Es ist immer nur das nächste noch nicht gelöste Türchen offen — alle anderen sind gesperrt.
- Zusätzlich gilt die Datums-Regel: Im Dezember sind Türchen bis zum heutigen Tag freigeschaltet, ab dem 25. Dezember alle bis 24. Verpasste Tage lassen sich der Reihe nach nachholen. Außerhalb des Dezembers ist noch kein Türchen offen.
- Über den Schalter „Datumsregel aktiv" im Kopfbereich lässt sich die Datums-Regel ausschalten. Dann sind alle Türchen unabhängig vom Datum der Reihe nach spielbar; die Einstellung bleibt im Browser gespeichert und wird zwischen offenen Tabs abgeglichen.
- Aufgabentypen: 22 Multiple-Choice-Türchen, Türchen 12 ist eine Texteingabe (Groß-/Kleinschreibung und Leerzeichen egal), Türchen 18 eine Geschicklichkeitsaufgabe (6 Geschenke in Reihenfolge, mit 20 Sekunden Zeitlimit oder ohne Zeitlimit).
- Nach jeder richtigen Antwort erscheint eine kleine Belohnung. Türchen 24 zeigt einmalig das bildschirmfüllende Finale mit Schneefall und Christbaumkugeln; danach ist es über „Finale ansehen" erreichbar.
- Der Fortschritt wird im Browser gespeichert (versioniert) und zwischen offenen Tabs abgeglichen. Blockiert der Browser Website-Daten, funktioniert das Spiel trotzdem — dann ohne Speicherung über ein Neuladen hinweg.
- „Fortschritt zurücksetzen" löscht den gespeicherten Stand.

## Aufbau

```
project-adventskalender/
├── index.html            # Grundgerüst, Dialoge für Aufgabe und Finale
├── src/
│   ├── main.ts           # Rendering und Spielfluss
│   ├── style.css         # Design (gleichmäßiges 8×3-Raster, eckige Kacheln)
│   ├── data/doors.json   # Inhalte der 24 Türchen
│   └── game/             # Spiellogik, Textantworten, Speedclick, Belohnungen
├── specs/                # gehärtete Specs (Epic 1, Datums-Regel, Epic 2)
├── docs/adr/             # Architektur-Entscheidungen
└── CHANGELOG.md          # Kurzüberblick über den Fortschritt
```

## Barrierefreiheit

- Türchen, Antworten und Geschenke sind per Tastatur bedienbar (sichtbarer Fokus).
- Zustände stehen zusätzlich als Text („gesperrt", „offen", „gelöst") und als `aria-label` bereit.
- Rückmeldungen werden über `aria-live` angesagt; jede Texteingabe hat ein `<label>`.
- Alle Text-/Hintergrund-Kombinationen erreichen mindestens 4,5:1 Kontrast (WCAG 2.1 AA).
- Die Geschicklichkeitsaufgabe bietet eine Variante ohne Zeitlimit.

## Bewusste Grenzen

- **Keine Profile/Accounts:** Das optionale Epic 3 (Fortschritt pro Profil über `json-server`) ist nicht umgesetzt. Der Fortschritt liegt pro Browser, nicht geräteübergreifend.
- **Datums-Regel standardmäßig aktiv:** Sie lässt sich über den Schalter im Kopfbereich ausschalten. Die Einstellung gilt pro Browser und wird nicht zwischen Geräten geteilt.
- **Kein Moorhuhn-Minigame:** Der optionale `shooter`-Typ gehört nicht zum Workshop-Umfang.
