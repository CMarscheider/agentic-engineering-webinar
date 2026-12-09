# Projekt-Spec: 🎆 Sylvester-Feuerwerk-Batterie

> Diese Spec beschreibt, **was** gebaut werden soll — nicht, wie du es tippst.
> Deine Aufgabe im Workshop: die Spec einmal mit dem Agenten **härten** (`grill-me`) und ihn sie dann
> **autonom Epic für Epic** umsetzen lassen. Du prüfst (reviewst) nach **jedem** Epic. Mehr machst du
> nicht manuell. Siehe [`README.md`](README.md) für den genauen Ablauf.

---

## 1. Idee in einem Satz

Ein digitales Sylvester-Spiel: Die Teilnehmenden zünden eine **mehrstufige Feuerwerks-Batterie**. Jede richtig beantwortete Frage lässt den **Funken auf die nächste Lunte überspringen**, während falsche Antworten zu einem **Blindgänger** führen. So arbeitet man sich Stufe für Stufe bis zum großen **Mitternachts-Finale** vor — perfekt für Eltern, die ihren Kindern an Sylvester eine kleine interaktive Überraschung schenken wollen.

## 2. Zielbild / Pitch

- Spielbar im Browser, ideal auf Tablet/Laptop/Handy am Sylvester-Abend.
- Klares Fortschritts-Gefühl: nur die jeweils **nächste Stufe** der Batterie ist zündbar, der Rest verriegelt.
- Hinter jeder Stufe eine **kleine Belohnung** (Funken-Effekt, Spruch, Emoji) — am **Ende** das **große Mitternachts-Finale**.
- Fortschritt bleibt nach dem Neuladen erhalten (lokal gespeichert).
- **Reset** möglich, damit das Spiel an Sylvester mehrfach (z. B. mit Geschwistern) gespielt werden kann.

## 3. Kern-Features (Must-have)

1. **Batterie-Ansicht** mit **N Stufen** (z. B. 12 Stufen — passend zu 12 Uhr Mitternacht). Die Stufen sind **vertikal** angeordnet wie eine echte Feuerwerksbatterie: **Stufe 1 (Boden) bis Stufe N (Spitze)**. Stufe N ist optisch hervorgehoben (größer, golden, „Finale“). Jede Stufe zeigt klar die Zustände *verriegelt*, *bereit/zündbar* und *gezündet/gelöst*.
2. **Sequenzielle Zündung:** Zu Beginn ist nur **Stufe 1** (die unterste Lunte) zündbar. Stufe *N+1* wird erst zündbar, wenn Stufe *N* **gelöst** wurde. Verriegelte Stufen sind nicht anklickbar.
3. **Quiz-Dialog:** Klick auf eine zündbare Stufe öffnet die zugehörige **Quizfrage** (Typ je Stufe, Abschnitt 6).
4. **Lösungs-Logik:**
   - **Gelöst (richtig):** Funke springt zur nächsten Lunte → Stufe wird *gezündet* markiert, **kleiner visueller Belohnungseffekt** (Funken, Spruch, Emoji), **nächste Stufe wird zündbar**.
   - **Nicht gelöst / falsch:** **Blindgänger!** — Stufe bleibt *bereit*, freundlicher Hinweis („Blindgänger — versuch's noch mal!“), erneuter Versuch möglich. Optional: kurzer „Zünder versagt“-Effekt (Rauch, kurzes Zischen).
5. **Nur Sylvester-/Neujahrs-Themen:** Alle Fragen/Aufgaben drehen sich um **Sylvester-Bräuche, Feuerwerk, Silvester-Traditionen weltweit, Neujahrsvorsätze, Countdown, Glücksbringer** etc.
6. **Finale an der Spitze (Stufe N):** Sobald die **letzte Stufe gelöst** ist, wird das **große Mitternachts-Finale** ausgelöst — keine simple Confetti-Wolke, sondern eine **stimmungsvolle Feuerwerks-Animation** (mehrere Salven, Farbwechsel, „Frohes Neues Jahr!“-Gruß, optional Countdown-Sound). Design frei, aber **„mitternachts-feierlich“**. Das Feuerwerk erscheint **sofort nach dem Durchspielen, unabhängig von der Uhrzeit** — ob man also morgens, mittags oder spät abends durchspielt, das Feuerwerk ist in der App zu sehen (z. B. um 14:30 Uhr, wenn man um 14:00 gestartet ist).
7. **Persistenz:** Gezündete Stufen und Fortschritt überleben einen Reload (localStorage).
8. **Reset:** Möglichkeit, den Fortschritt zurückzusetzen (neues Spiel / für Geschwister).

## 4. Stufen-Datenmodell

Die N Stufen liegen als Daten vor (`stages.json` bzw. in json-server), getrennt von der UI-Logik. Jede Stufe trägt einen **Aufgaben-Typ**. Vorschlag:

```json
{
  "stage": 1,
  "type": "mc",
  "question": "Welches Land feiert den Jahreswechsel traditionell als ERSTES?",
  "options": ["Australien", "Neuseeland", "Kiribati (Line Islands)", "Fidschi"],
  "correctIndex": 2,
  "reward": "✨ Funke gezündet — Stufe 1 brennt!",
  "fuseLabel": "Lunte 1"
}
```

- `type`: bestimmt den Fragetyp/Mini-Game (Abschnitt 6).
- `stage` 1–N, eindeutig; `reward`: kurze Belohnung (Text/Emoji) nach erfolgreichem Zünden.
- `fuseLabel`: optionaler Anzeigenamen der Lunte (z. B. „Lunte 1“, „Zünder 1“, „Boden-Lunte“).
- Felder je nach `type` unterschiedlich (z. B. `answer` als Text statt `options`/`correctIndex`).

> Platzhalter-Inhalte sind okay — der Fokus liegt auf der Mechanik, nicht auf perfekten Quizfragen.

## 5. Datums-/Countdown-Logik (mit Dev-Toggle)

Eine zentrale Konfigurationsvariable steuert das Verhalten, z. B. `COUNTDOWN_ENABLED`:

- **Toggle AUS (Standard / Test heute / Workshop):** rein **sequenziell** — alle Stufen sind der Reihe nach zündbar, unabhängig vom Datum/Uhrzeit. So lässt sich das Spiel im Workshop komplett durchspielen. Das **Mitternachts-Finale** erscheint hier **sofort nach Lösen der letzten Stufe** (keine Zeitbindung).

- **Toggle AN (echter Sylvester-Betrieb):** Die Batterie ist **am 31.12. und am 1.1.** **ganztägig** spielbar.
  - **Ganztägig:** Stufen 1 bis N **der Reihe nach** zündbar (Nachhol-Logik: verpasste Stufen nacheinander nachholbar, jeweils nur nach korrekter Lösung). Das Spiel kann also auch morgens/mittags gestartet und durchgespielt werden.
  - **Finale:** Sobald die **letzte Stufe gelöst** ist, erscheint das große **Feuerwerk** **sofort in der App** — **unabhängig von der Uhrzeit** (z. B. auch um 14:30, wenn man um 14:00 gestartet ist). Das Feuerwerk ist also **nicht** an die Uhrzeit 00:00 Uhr gebunden, sondern an das **Durchspielen**.
  - Nach dem Finale → Reset möglich für neue Runde.

- **Außerhalb 31.12. / 01.01. (ohne Toggle AUS):** Batterie komplett verriegelt; Hinweis: „Zu früh dran — das Sylvester-Feuerwerk startet erst am 31.12./1.1.!“

> Für die Workshop-Demo bleibt der Toggle **AUS**. Die Countdown-Logik muss sauber hinter dem Toggle liegen, damit sie ohne Code-Umbau aktivierbar ist.

## 6. Aufgaben-Typen (Mini-Games / Quiz-Formate)

Damit nicht jede Stufe ein reines „1 Klick richtig/falsch“ ist, gibt es mehrere Typen:

**Pflicht (Kern):**
- `mc` — **Multiple-Choice**-Sylvester-Frage (eine richtige Option).
- `text` — **Texteingabe**: Antwort eintippen, normalisiert vergleichen (Groß/Klein, Leerzeichen egal). Z. B. „Wie heißt der Brauch, Blei zu gießen?“ → „Bleigießen“.
- `speedclick` — **Geschicklichkeit/Reaktion**: Elemente (z. B. aufsteigende Raketen, Funken, Sektkorken) in **richtiger Reihenfolge** oder **schnell hintereinander** innerhalb eines Zeitlimits anklicken. 1–2 Stufen nutzen diesen Typ.

**Optional (Stretch):**
- `sequence` — **Lunte-Verfolgungs-Spiel**: Eine animierte Lunte brennt visuell ab — der Spieler muss im richtigen Moment (kurz vor dem Pulver) klicken/antippen, um die Zündung auszulösen. Timing-basiert.
- `memory` — **Paar-Finden**: Sylvester-Symbole (Rakete, Glücksschwein, Kleeblatt, Sektglas, Uhr, Feuerwerk) als Memory — alle Paare finden schaltet frei.

> Jedes Mini-Game endet in einem klaren **gelöst / Blindgänger** und nutzt dieselbe Freischalt-Logik.

## 7. Profile / Familien-Modus (optionales Epic — nur mit Backend)

Für Teilnehmende, die ein Backend bauen (json-server oder Django). Ziel: **Mehrere Kinder / Familienmitglieder spielen unabhängig**, jedes Profil hat eigenen Fortschritt.

- **Leichtgewichtige Profile**, kein echtes Passwort-Auth: Profil per **Name** auswählen oder neu anlegen.
- Fortschritt wird **pro Profil** gespeichert (in json-server statt nur `localStorage`).
- **Hinweis:** json-server bietet keine echte Authentifizierung/Sicherheit — das ist hier bewusst nur ein einfacher Profil-Umschalter, **kein** Sicherheits-Login. (Echtes Login nur mit Django sinnvoll.)
- **Fallback:** Ohne Profile läuft das Spiel als Single-Player über `localStorage` — so können auch Frontend-Only-Teilnehmende das Projekt vollständig bauen.

## 8. Akzeptanzkriterien (verifizierbar — Grundlage für `verify`)

- [ ] Beim ersten Laden ist nur **Stufe 1** zündbar; der Rest ist verriegelt und nicht anklickbar.
- [ ] Klick auf eine zündbare Stufe öffnet deren Aufgabe im passenden Aufgaben-Typ.
- [ ] **Blindgänger (falsch/nicht gelöst):** Stufe bleibt *bereit*, Hinweis erscheint, nächste bleibt verriegelt.
- [ ] **Gezündet (gelöst):** Stufe wird *gezündet*, Belohnung erscheint, **nächste Stufe wird zündbar**.
- [ ] Man kann sich **lückenlos von 1 bis N** durcharbeiten.
- [ ] Nach **Reload** bleibt der Fortschritt korrekt erhalten.
- [ ] **Stufe N** löst das **große Mitternachts-Finale** aus (Feuerwerks-Animation + Gruß).
- [ ] **Reset** setzt den Zustand sauber zurück.
- [ ] `COUNTDOWN_ENABLED = false` → alles sequenziell spielbar, Finale erscheint sofort nach Lösen der letzten Stufe. `= true` → **am 31.12. und 1.1. ganztägig** spielbar (Nachhol-Logik greift); **Finale erscheint sofort nach Lösen der letzten Stufe** (unabhängig von der Uhrzeit, z. B. auch um 14:30); außerhalb der beiden Tage mit „zu früh dran“-Hinweis verriegelt.
- [ ] *(Falls Profile-Epic:)* Zwei Profile haben **getrennten** Fortschritt.

## 9. Accessibility (WCAG 2.1 AA, workshop-gerecht)

- Stufen & Antworten per **Tastatur** bedienbar (sichtbarer Fokus, Enter/Space).
- Zustände nicht nur über Farbe (zusätzlich Icon/`aria-label`: „verriegelt“, „bereit“, „gezündet“).
- Richtig/falsch-Rückmeldung über `aria-live` ansagen; jede Eingabe hat ein `<label>`.
- Ausreichender Kontrast (4.5:1 Fließtext).
- Geschicklichkeits-Minigames (`speedclick`, `sequence`): eine erreichbare, faire Zeit; **zugänglichere Alternative anbieten** (z. B. untimed Modus, Enter-Taste statt Klick).
- Animationen (Finale, Lunte) respektieren `prefers-reduced-motion`.

## 10. Stack (nach eigenem Level wählbar)

Alle Stacks der Weiterbildung sind erlaubt — jede/r nach Level:

- **Empfohlen:** **HTML/CSS/JS** + **`json-server`** als kostenloses Fake-REST-Backend (`npx json-server db.json`).
- **Auch möglich:** **Vite + TypeScript**, **Angular**, oder **Python/Django** (echtes Backend/Login).

Sichtbare Texte auf **Deutsch**, Code & Bezeichner auf **Englisch**.

## Offene Fragen fürs Härten (`/grilling` muss das mit der/dem Teilnehmenden klären)

> Diese Punkte sind **bewusst noch nicht entschieden**. Beim Härten der Spec (`/grilling`) soll der Agent
> die/den Teilnehmenden hierzu **gezielt grillen**, bis klare, umsetzbare Antworten vorliegen — nicht
> einfach selbst festlegen.

- **Design der Lunten:** Wie sollen die Lunten/Stufen optisch aussehen? Realistische Feuerwerksbatterie
  oder stilisiert/abstrakt? Wie werden die Zustände (*verriegelt*, *bereit/zündbar*, *gezündet*) visuell
  dargestellt — z. B. brennende vs. erloschene Lunte, Funkenanimation, Farb-/Glow-Wechsel? Gibt es
  Vorbilder/Referenzen?
- **Stärke des End-Feuerwerks:** Wie opulent soll das Mitternachts-Finale werden? Wie viele Salven/Farben,
  wie lange, mit Sound? Reicht eine solide Animation oder soll es ein „Wow“-Effekt mit mehreren Phasen
  werden? Wo liegt die Grenze zwischen „beeindruckend“ und „Performance/Aufwand noch workshop-tauglich“?

## 11. Epic-Zuschnitt (2 Pflicht + 1 optional → 2–3 h)

- **Epic 1 — Batterie & Quiz-Kern:** vertikale N-Stufen-Ansicht (Finale-Stufe hervorgehoben), Zustände, `mc`-Fragen, richtig/Blindgänger-Logik, sequenzielle Freischaltung, kleine Belohnung je Stufe, einfache Persistenz (localStorage).
- **Epic 2 — Datums-Logik, Mini-Games & Finale:** `COUNTDOWN_ENABLED` + Datums-Logik (31.12./1.1. ganztägig spielbar, außerhalb verriegelt), `text`- und `speedclick`-Aufgaben, robuste Persistenz, großes **Mitternachts-Finale** (Feuerwerks-Animation — erscheint **sofort nach Lösen der letzten Stufe**, unabhängig von der Uhrzeit). *(Stretch: `sequence`, `memory`.)*
- **Epic 3 (optional, mit Backend) — Profile & Familien-Modus:** leichte Profile + Fortschritt pro Profil über json-server, Mehrspieler; `localStorage`-Fallback bleibt erhalten.