# Spec 1 – Adventskalender-Quiz: Grill-Runde 1

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `projektbeschreibung/adventskalender-plan.md`

## Ausgangslage

Der rohe Plan beschreibt ein Adventskalender-Quiz mit 24 Türchen: Aufgaben (mc, text, speedclick, optional shooter), sequenzielle Freischaltung, Persistenz, Reset, Finale am 24., Datums-Logik hinter Toggle `DATE_LOCK_ENABLED` und ein optionales Accounts-Epic mit Backend. Offen gelassen wurden: Anordnung der Nummern im Grid, Art der Belohnung, optische Richtung.

## Design-Tree dieser Runde

### Q1 – **Stack**
Welchen Stack nutzen wir für Epic 1 und 2?
- Option A: HTML/CSS/JS, Persistenz über `localStorage`
- Option B: Vite + TypeScript
- Option C: Angular
- Option D: Python/Django

**Antwort des Nutzers:** B (Vite + TypeScript)

### Q2 – **Anordnung der Nummern im Grid**
Sind die Türchen geordnet oder zufällig angeordnet?
- Option A: geordnet 1–24
- Option B: zufällig, einmal pro Session gemischt
- Option C: zufällig, bei jedem Reload neu

**Antwort des Nutzers:** B (zufällig, einmal pro Session gemischt)

### Q3 – **Belohnung pro Türchen**
Wie sieht die kleine Belohnung aus?
- Option A: Text + Emoji im Overlay, je Türchen individuell im Datenmodell
- Option B: Bild oder Animation pro Türchen
- Option C: für alle Türchen gleich

**Antwort des Nutzers:** B (Bild oder Animation pro Türchen)

### Q4 – **Optische Richtung**
Welche Stimmung hat der Kalender?
- Option A: festlich-warm (Rot, Grün, Gold, Schnee-Akzente)
- Option B: schlicht-modern
- Option C: verspielt-cartoonhaft

**Antwort des Nutzers:** A (festlich-warm)

### Q5 – **Datums-Logik**
Soll `DATE_LOCK_ENABLED` umgesetzt werden?
- Option A: ja, umsetzen, Default AUS
- Option B: nur den Schalter vorbereiten, Logik später
- Option C: weglassen

**Antwort des Nutzers:** C (weglassen)

## Beschlüsse

1. **Stack:** Vite + TypeScript für Epic 1 und 2.
2. **Grid-Anordnung:** Die Nummern 1–24 werden einmal pro Session zufällig gemischt. Die Kacheln bleiben unregelmäßig groß, Türchen 24 bleibt am größten.
3. **Belohnung:** Bild oder Animation pro Türchen, individuell je Türchen.
4. **Optik:** Festlich-warm, Farben Rot, Grün, Gold, Schnee-Akzente.
5. **Datums-Logik entfällt:** Kein Toggle `DATE_LOCK_ENABLED`, keine Nachhol-Logik. Die Akzeptanzkriterien zur Datums-Logik (Plan, Abschnitt 5 und 8) gelten damit nicht mehr. Das ist eine Abweichung vom Plan und wird in der Änderungsliste festgehalten.
6. **Keine Smileys im gesamten Projekt:** Weder im Code, in der UI, in Texten, Commit-Messages noch in Dokumenten. Die Belohnungen aus dem Plan (Emoji-Vorschlag) und die Emoji-Umsetzung aus Q4 werden deshalb nicht übernommen. Visuals kommen über CSS, SVG oder Bilder.

## Frontier / Nächste Runde

Die Frontier ist nicht leer, folgende Fragen bauen auf den Beschlüssen auf:

- **Q6 (aus Beschluss 2):** Was heißt „einmal pro Session“ genau? Gilt die Mischung pro Browser-Tab (`sessionStorage`) oder pro Besuch? Wie wirkt sich das auf die Persistenz aus, wenn der Nutzer neu lädt? Empfehlung: `sessionStorage`, damit die Reihenfolge beim Reload gleich bleibt und der Fortschritt in `localStorage` liegt.
- **Q7 (aus Beschluss 2 und Freischaltung):** Wie findet der Nutzer nach der Mischung das aktuelle Türchen? Empfehlung: Der nächste spielbare Türchen wird hervorgehoben, mit Zustandsangabe per Text und `aria-label`.
- **Q8 (aus Beschluss 3):** Woher kommen die Bilder oder Animationen? Optionen: selbst erstellen (CSS/SVG), eigene Bilder hinzufügen, KI-generieren. Empfehlung: CSS/SVG-Animationen, damit keine Bild-Assets nötig sind.
- **Q9 (aus Beschluss 1):** Epic 3 (Accounts mit json-server): ja oder nein? Mit Vite + TypeScript ist es möglich. Empfehlung: nein, zunächst Epic 1 und 2 abschließen.
- **Q10 (aus Beschluss 4):** Konkrete Farbpalette und Typografie. Empfehlung: Die Palette wird im Design-Schritt festgelegt, nicht hier.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Grid, Belohnung, Optik, Datums-Logik, keine Smileys | Antworten eingearbeitet, Runde 2 offen |
