# Spec 1 – tres: Grill-Runde 1

## Meta

- **Nummer:** 1
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `projektbeschreibung/tres-plan.md`

## Ausgangslage

Der Plan beschreibt ein Shedding-Kartenspiel mit 1–3 Bots, Sonderkarten (Skip, Reverse, Draw Two, Wild, Wild Draw Four), Stapeln von Draw-Karten, „Tres!"-Ruf und Einzelrunden ohne Persistenz. Die Spielregeln sind weitgehend verbindlich; offen sind im Plan ausdrücklich die Anzeige der Regeln sowie die Stack-Wahl zu Beginn von Epic 1. Zusätzlich müssen Startaufbau, Optik und mobile Nutzung geklärt werden, weil sie die Struktur des ersten Epics bestimmen.

## Design-Tree dieser Runde

### Q1 – **Stack**

Welche Stufe baust du tres auf?

- Option A: **HTML/CSS/JS klassisch** — keine ES-Module, mehrere Skripte, DOM-Zugriff erlaubt, keine automatisierten Tests (Regeln werden im Browser durchgespielt).
- Option B: **Vite + TypeScript** — Spiellogik DOM-frei als reine Funktionen, Vitest-Tests für Matching, Sonderkarten, Stapeln, Ruf und Rundenende.
- Option C: **Angular** — gleiche Logik-Trennung wie B, zusätzlich Komponenten-Framework.

➡️ Empfehlung: **A.** Du hast wenig eigene Bauerfahrung; die Einsteiger-Regeln aus dem Plan (klassische Skripte, kurze Funktionen, Template-Funktionen) halten das Projekt überschaubar. Der Preis: Die Regeln werden von Hand im Browser geprüft, nicht automatisiert.

**Antwort des Nutzers:** **C — Angular.** Die Spiellogik wird DOM-frei als reine Funktionen/State-Machine umgesetzt und mit Vitest getestet.

### Q2 – **Regeln anzeigen**

Sollen die Spielregeln im Produkt erklärt werden?

- Option A: Button **„Regeln"** öffnet ein Overlay mit Kurzregeln und einer Übersicht der Sonderkarten; jederzeit erreichbar, per Tastatur bedienbar.
- Option B: Nur kurze Tooltips/Infoboxen an den Sonderkarten.
- Option C: Keine Regeln im Produkt — Regelkenntnis wird vorausgesetzt.

➡️ Empfehlung: **A.** Das Overlay hilft Einsteiger:innen, ohne den Spielfluss zu stören, und erfüllt die Accessibility-Vorgaben (Dialog, Fokus, Tastatur).

**Antwort des Nutzers:** **A — Regeln-Overlay.**

### Q3 – **Start und Spieleranzahl**

Wie wählt man die Zahl der Bots (1–3, Default 2)?

- Option A: **Startbildschirm** mit Auswahl „1 / 2 / 3 Bots" und Button „Spiel starten"; während einer Partie ist die Auswahl gesperrt.
- Option B: Auswahl im Kopfbereich, Änderung startet eine neue Runde.
- Option C: Fest zwei Bots, keine Auswahl.

➡️ Empfehlung: **A.** Klar getrennt vom Spieltisch, keine versehentlichen Neustarts mitten in der Partie und die Vorgabe „vor Rundenstart wählbar" ist direkt erfüllt.

**Antwort des Nutzers:** **A — Startbildschirm.**

### Q4 – **Optische Richtung**

Welche Stimmung soll der Spieltisch haben?

- Option A: Ruhiger **grüner Filz-Tisch**, helle Karten, vier klar unterscheidbare Farben mit Buchstabe/Symbol (eigenes neutrales Design, keine Mattel-Optik).
- Option B: Heller, minimalistischer Hintergrund mit farbigen Karten.
- Option C: Bunt und verspielt mit kräftigen Hintergründen.

➡️ Empfehlung: **A.** Karten und aktuelle Farbe bleiben gut lesbar, die Farben sind nicht das einzige Unterscheidungsmerkmal, und es wirkt wie ein echter Spieltisch, ohne fremde Markenoptik zu kopieren.

**Antwort des Nutzers:** **C — bunt und verspielt.** Die konkrete Ausgestaltung wird in der nächsten Runde geklärt.

### Q5 – **Handy und Responsive**

Muss tres auf dem Handy spielbar sein?

- Option A: **Desktop-first, aber auf dem Handy voll spielbar**: Handkarten brechen um oder lassen sich horizontal scrollen, Tap-Ziele bleiben groß.
- Option B: Nur Desktop — schmale Bildschirme werden nicht besonders unterstützt.

➡️ Empfehlung: **A.** Der Plan spricht ausdrücklich von „Klick/Tap"; ein Kartenspiel wird häufig am Handy ausprobiert. Der Zusatzaufwand bleibt überschaubar, wenn das Layout von Anfang an flexibel gebaut wird.

**Antwort des Nutzers:** **A — am Handy voll spielbar.**

## Beschlüsse

1. **Stack (Q1 C):** Angular. Die Spiellogik liegt in eigenen, DOM- und Angular-freien Dateien als reine Funktionen/State-Machine und wird mit Vitest getestet (Akzeptanzkriterium des Plans). Aufbau mit Angular CLI; Komponenten bleiben dünn und delegieren an die Logik.
2. **Regeln (Q2 A):** Ein jederzeit erreichbarer „Regeln"-Button öffnet ein Overlay mit Kurzregeln und Sonderkarten-Übersicht. Per Tastatur bedienbar und schließbar.
3. **Start (Q3 A):** Vor jeder Partie ein Startbildschirm mit Auswahl 1, 2 oder 3 Bots (Default 2) und „Spiel starten"; während der Partie ist die Auswahl gesperrt.
4. **Optik (Q4 C):** Bunt und verspielt. Konkrete Farben/Formen/Animationen werden in Runde 2 festgelegt; Farben bleiben nicht das einzige Unterscheidungsmerkmal.
5. **Mobil (Q5 A):** Desktop-first, aber auf dem Handy voll spielbar (flexible Handkarten, große Tap-Ziele).
6. **Testumfang:** Da Angular gewählt ist, sind Unit-Tests für Matching, Sonderkarten, Stapeln, Ruf-Strafe, Nachmischen und Rundenende Pflicht.

## Frontier / Nächste Runde

- **„Neue Runde" nach dem Gewinn:** Führt der Button zurück zum Startbildschirm oder startet er direkt mit derselben Bot-Anzahl? (hängt an Q3 A)
- **Regeln-Overlay im laufenden Spiel:** Pausiert das Spiel, solange das Overlay offen ist, oder läuft es weiter? (hängt an Q2 A)
- **Konkretisierung „bunt und verspielt":** Welche Farbwelt/Formsprache soll der Design-Durchgang umsetzen? (hängt an Q4 C)
- Epic 3 (optional) wird später separat mit `/plan-custom-epic` geplant.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Regeln, Start/Spieleranzahl, Optik, Responsive | Abgeschlossen |
| spec2.md | Grill-Runde 2: Rundenwechsel, Pause bei Regeln, Design-Konkretisierung | Fragen gestellt |
