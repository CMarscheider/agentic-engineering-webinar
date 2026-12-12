# Spec 4 – Adventskalender-Quiz: Grill-Runde 1 für Epic 2

## Meta

- **Nummer:** 4
- **Erstellt:** 2026-12-12
- **Status:** Fragen gestellt
- **Quelle:** `projektbeschreibung/adventskalender-plan.md`, Abschnitt 11 (Epic 2), und `specs/spec3.md`

## Ausgangslage

Epic 1 ist gemergt: Grid, `mc`-Quiz, Belohnung pro Türchen, Persistenz, Reset und die Datums-Regel (spec3). Epic 2 aus dem Plan umfasst:
- Aufgabentypen `text` und `speedclick`
- das große Finale am 24. Dezember
- robuste Persistenz
- optional das Moorhuhn-Minigame `shooter`

Die Datums-Logik gehört nicht mehr zu Epic 2.

## Design-Tree dieser Runde

### Q1 – **Verteilung der Aufgabentypen**
Wie viele Türchen bekommen welchen Typ?
- Option A: 22 `mc`, 1 `text` (Türchen 12), 1 `speedclick` (Türchen 18)
- Option B: 18 `mc`, 4 `text`, 2 `speedclick`
- Option C: anders, du nennst die Verteilung

➡️ Empfehlung: **A.** Der Plan sieht für `speedclick` nur 1 bis 2 Türchen vor. Mit `text` sind die Aufgaben vielseitig, ohne den Workshop-Umfang zu sprengen.

**Antwort des Nutzers:** _offen_

### Q2 – **Geschicklichkeits-Aufgabe (`speedclick`)**
Wie funktioniert die Aufgabe?
- Option A: 6 Geschenke erscheinen nacheinander, sie müssen in der angezeigten Reihenfolge innerhalb von 20 Sekunden angeklickt werden.
- Option B: Alle Geschenke erscheinen gleichzeitig, es zählt die Reihenfolge der Klicks.
- Option C: Ein Schnell-Klick-Ziel mit fester Anzahl Klicks innerhalb der Zeit.

➡️ Empfehlung: **A.** Die Reihenfolge ist klar nachvollziehbar, und mit 20 Sekunden bleibt die Aufgabe fair. Für Menschen, die Zeitdruck schwer fällt, gibt es zusätzlich eine Alternative: Die Reihenfolge lässt sich per Tastatur mit Pfeiltasten und Enter eingeben, ohne Zeitlimit.

**Antwort des Nutzers:** _offen_

### Q3 – **Finale am 24. Dezember**
Was passiert, wenn Türchen 24 gelöst wird?
- Option A: Vollflächiges Overlay mit CSS-Schneefall, fallenden Christbaumkugeln (SVG), Gruß „Frohe Weihnachten“, Schließen-Button. Wird einmal gezeigt, danach über einen Button „Finale ansehen“ im Kalender erreichbar.
- Option B: Wie A, aber das Finale wird jedes Mal beim Öffnen des Kalenders gezeigt.
- Option C: Nur ein Gruß im Kalender, ohne Animation.

➡️ Empfehlung: **A.** Das entspricht dem Plan (festlich, keine einfache Konfetti-Wolke), ohne jedes Mal zu stören. Die Animation bleibt ohne Bilder und ohne Smileys.

**Antwort des Nutzers:** _offen_

### Q4 – **Robuste Persistenz**
Was soll über die Epic-1-Lösung hinaus gelten?
- Option A: Gespeicherte Daten erhalten eine Versionsnummer. Ungültige oder veraltete Daten werden beim Laden sicher verworfen, der Kalender startet dann ohne Absturz.
- Option B: Wie A, plus Migration alter Daten auf das neue Format.
- Option C: Wie bisher, keine Änderung.

➡️ Empfehlung: **A.** Migration ist bei einem Kalender ohne Nutzerdaten über mehrere Versionen nicht nötig, eine Versionsnummer mit sicherem Verwerfen reicht.

**Antwort des Nutzers:** _offen_

## Beschlüsse

1. **Verteilung (Q1 A):** 22 Türchen `mc`, Türchen 12 `text`, Türchen 18 `speedclick`.
2. **speedclick (Q2 A):** 6 Geschenke erscheinen nacheinander, Klick in der angezeigten Reihenfolge innerhalb von 20 Sekunden. Zugängliche Alternative ohne Zeitlimit: Reihenfolge per Pfeiltasten und Enter.
3. **Finale (Q3 A):** Bei gelöstem Türchen 24 erscheint ein Overlay mit CSS-Schneefall, fallenden Christbaumkugeln (SVG) und dem Gruß „Frohe Weihnachten“. Es wird einmal gezeigt, danach über den Button „Finale ansehen“ erreichbar. Keine Bilder, keine Smileys.
4. **Persistenz (Q4 A):** Gespeicherte Daten erhalten eine Versionsnummer. Ungültige oder alte Daten werden beim Laden verworfen, ohne Absturz. Keine Migration.
5. **Nicht in Epic 2:** Das Minigame `shooter` (Moorhuhn-Stil). Es wird als eigenes Epic geführt.

## Frontier / Nächste Runde

Keine offenen Entscheidungen. Die Umsetzungsdetails legt der Agent in `/implement-spec` fest und dokumentiert sie im Changelog:
- Inhalt der `text`-Aufgabe in Türchen 12 und Normalisierung (Groß- und Kleinschreibung sowie Leerzeichen egal).
- Gestaltung der sechs Geschenke für `speedclick`.

Bestätigung durch den Nutzer: erteilt (Antwort „alle Empfehlungen“).

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec4.md | Grill-Runde 1 für Epic 2: Verteilung, speedclick, Finale, Persistenz, shooter ausgeschlossen | Abgeschlossen |
