# Projekt-Spec: 🎄 Adventskalender-Quiz

> Diese Spec beschreibt, **was** gebaut werden soll — nicht, wie du es tippst.
> Deine Aufgabe im Workshop: die Spec einmal mit dem Agenten **härten** (`grill-me`) und ihn sie dann
> **autonom Epic für Epic** umsetzen lassen. Du prüfst (reviewst) nach **jedem** Epic. Mehr machst du
> nicht manuell. Siehe [`README.md`](README.md) für den Ablauf.

---

## 1. Idee in einem Satz

Ein digitaler Adventskalender mit 24 Türchen. Hinter jedem Türchen wartet eine **weihnachtliche**
Aufgabe (Quizfrage oder Mini-Game) — erst wenn sie **gelöst** ist, öffnet sich das nächste Türchen.
So arbeitet man sich bis zum **24.** vor, der ein großes weihnachtliches Finale enthält.

## 2. Zielbild / Pitch

- Spielbar im Browser.
- Klares Fortschritts-Gefühl: nur das jeweils nächste (bzw. heutige) Türchen ist offen, der Rest verriegelt.
- Hinter jedem Türchen eine **kleine Belohnung** — am **24.** das **große Finale**.
- Fortschritt bleibt nach dem Neuladen erhalten.

## 3. Kern-Features (Must-have)

1. **Kalender-Grid** mit 24 Türchen (1–24). Die Kacheln sind **unterschiedlich groß** angeordnet
   (unregelmäßiges Grid), **Türchen 24 ist das größte**. Jedes Türchen zeigt klar die Zustände
   *verriegelt*, *offen/aktuell* und *gelöst*.
2. **Sequenzielle Freischaltung:** Zu Beginn ist nur das erste spielbare Türchen offen. Türchen *N+1*
   wird erst spielbar, wenn *N* gelöst wurde. Verriegelte Türchen sind nicht anklickbar.
   *(Mit aktivierter Datums-Logik, Abschnitt 5, kommt die Datumsbedingung zusätzlich dazu.)*
3. **Aufgaben-Dialog:** Klick auf ein offenes Türchen öffnet dessen Aufgabe (Typ je Türchen, Abschnitt 6).
4. **Lösungs-Logik:**
   - **Gelöst** → Türchen dauerhaft als *gelöst* markiert, **kleine Belohnung** anzeigen, nächstes Türchen
     freischalten.
   - **Nicht gelöst / falsch** → Türchen bleibt *offen*, freundlicher Hinweis, erneuter Versuch möglich.
5. **Nur weihnachtliche Inhalte:** Alle Fragen/Aufgaben haben ein **Weihnachts-Thema**.
6. **Finale am 24.:** Nach Lösen von Türchen 24 erscheint ein **besonderes, weihnachtliches Finale** —
   keine simple Confetti-Wolke, sondern eine stimmungsvolle Animation (z. B. Schneefall + fallende
   Christbaumkugeln + leuchtender Baum/Stern + „Frohe Weihnachten"-Gruß). Design frei, aber „festlich".
7. **Persistenz:** Gelöste Türchen und Fortschritt überleben einen Reload.
8. **Reset:** Möglichkeit, den Fortschritt zurückzusetzen.

## 4. Aufgaben-Datenmodell

Die 24 Aufgaben liegen als Daten vor (`questions.json` bzw. in json-server), getrennt von der UI-Logik.
Jedes Türchen trägt einen **Aufgaben-Typ**. Vorschlag:

```json
{
  "day": 1,
  "type": "mc",
  "question": "Welche Pflanze küsst man sich traditionell unter ihr?",
  "options": ["Tanne", "Mistelzweig", "Stechpalme", "Efeu"],
  "correctIndex": 1,
  "reward": "🎁 Türchen 1 geschafft!"
}
```

- `type`: bestimmt das Mini-Game/den Fragetyp (Abschnitt 6).
- `day` 1–24, eindeutig; `reward`: kurze Belohnung (Text/Emoji/Bild) hinter dem Türchen.
- Felder je nach `type` unterschiedlich (z. B. `answer` als Text statt `options`/`correctIndex`).

> Platzhalter-Inhalte sind okay — der Fokus liegt auf der Mechanik, nicht auf perfekten Quizfragen.

## 5. Datums-Freischaltung (mit Dev-Toggle)

Eine zentrale Konfigurationsvariable steuert das Verhalten, z. B. `DATE_LOCK_ENABLED`:

- **Toggle AUS (Standard / Test heute):** rein **sequenziell** — alle Türchen sind der Reihe nach
  anklickbar, unabhängig vom Datum. So lässt sich das Spiel im Workshop komplett durchspielen.
- **Toggle AN (echter Adventsbetrieb):** Ein Türchen für Tag *D* ist frühestens **am 1.–24. Dezember am
  Tag D** spielbar. **Nachhol-Logik:** Alle Türchen bis zum **heutigen Tag**, die noch nicht gelöst sind,
  sind **der Reihe nach** nachholbar (Türchen *N* braucht weiterhin *N-1* gelöst). Wer also Tage verpasst
  hat, kann mehrere offene Türchen nacheinander nachholen — jeweils **nur nach korrekter Lösung**.
- Zukünftige Türchen (Tag > heute) bleiben verriegelt, auch wenn vorherige gelöst sind.

> Für die Workshop-Demo bleibt der Toggle **AUS**. Die Datums-Logik muss sauber hinter dem Toggle liegen,
> damit sie ohne Code-Umbau aktivierbar ist.

## 6. Aufgaben-Typen (Mini-Games)

Damit nicht jedes Türchen ein reines „1 Klick richtig/falsch" ist, gibt es mehrere Typen:

**Pflicht (Kern):**
- `mc` — **Multiple-Choice**-Weihnachtsfrage (eine richtige Option).
- `text` — **Texteingabe**: Antwort eintippen, normalisiert vergleichen (Groß/Klein, Leerzeichen egal).
- `speedclick` — **Geschicklichkeit**: Elemente (z. B. Geschenke/Sterne) in **richtiger Reihenfolge** oder
  **schnell hintereinander** innerhalb eines Zeitlimits anklicken. 1–2 Türchen nutzen diesen Typ.

**Optional (Stretch):**
- `shooter` — **Moorhuhn-Stil**: auftauchende **Christbaumkugeln** innerhalb der Zeit „abschießen"
  (anklicken), ein Mindest-Score schaltet frei.

> Jedes Mini-Game endet in einem klaren **gelöst / nicht gelöst** und nutzt dieselbe Freischalt-Logik.

## 7. Accounts / Profile (optionales Epic — nur mit Backend)

Für Teilnehmende, die ein Backend bauen (json-server oder Django). Ziel: **eine Familie spielt
unabhängig**, jedes Profil hat eigenen Fortschritt.

- **Leichtgewichtige Profile**, kein echtes Passwort-Auth: Profil per **Name** auswählen oder neu anlegen.
- Fortschritt wird **pro Profil** gespeichert (in json-server statt nur `localStorage`).
- **Hinweis:** json-server bietet keine echte Authentifizierung/Sicherheit — das ist hier bewusst nur ein
  einfacher Profil-Umschalter, **kein** Sicherheits-Login. (Echtes Login nur mit Django sinnvoll.)
- **Fallback:** Ohne Accounts läuft das Spiel als Single-Player über `localStorage` — so können auch
  Frontend-Only-Teilnehmende das Projekt vollständig bauen.

## 8. Akzeptanzkriterien (verifizierbar — Grundlage für `verify`)

- [ ] Beim ersten Laden ist nur das erste Türchen spielbar; der Rest ist verriegelt und nicht anklickbar.
- [ ] Klick auf ein offenes Türchen öffnet dessen Aufgabe im passenden Aufgaben-Typ.
- [ ] **Falsch/nicht gelöst:** Türchen bleibt offen, Hinweis erscheint, nächstes bleibt verriegelt.
- [ ] **Gelöst:** Türchen wird *gelöst*, Belohnung erscheint, nächstes Türchen wird spielbar.
- [ ] Man kann sich **lückenlos von 1 bis 24** durcharbeiten.
- [ ] Nach **Reload** bleibt der Fortschritt korrekt erhalten.
- [ ] Türchen **24** löst das **besondere weihnachtliche Finale** aus.
- [ ] **Reset** setzt den Zustand sauber zurück.
- [ ] `DATE_LOCK_ENABLED = false` → alles sequenziell spielbar. `= true` → nur Türchen bis heute offen,
      verpasste Tage der Reihe nach nachholbar, zukünftige verriegelt.
- [ ] *(Falls Accounts-Epic:)* Zwei Profile haben **getrennten** Fortschritt.

## 9. Accessibility (WCAG 2.1 AA, workshop-gerecht)

- Türchen & Antworten per **Tastatur** bedienbar (sichtbarer Fokus, Enter/Space).
- Zustände nicht nur über Farbe (zusätzlich Icon/`aria-label`).
- Richtig/falsch-Rückmeldung über `aria-live` ansagen; jede Eingabe hat ein `<label>`.
- Ausreichender Kontrast (4.5:1 Fließtext).
- Geschicklichkeits-Minigames: eine erreichbare, faire Zeit; wenn möglich eine zugänglichere Alternative anbieten.

## 10. Stack (nach eigenem Level wählbar)

Alle Stacks der Weiterbildung sind erlaubt — jede/r nach Level:

- **Empfohlen:** **HTML/CSS/JS** + **`json-server`** als kostenloses Fake-REST-Backend (`npx json-server db.json`).
- **Auch möglich:** **Vite + TypeScript**, **Angular**, oder **Python/Django** (echtes Backend/Login).

Sichtbare Texte auf **Deutsch**, Code & Bezeichner auf **Englisch**.

## Offene Fragen fürs Härten (`/grilling` muss das mit der/dem Teilnehmenden klären)

> Diese Punkte sind **bewusst noch nicht entschieden**. Beim Härten der Spec (`/grilling`) soll der Agent
> die/den Teilnehmenden hierzu **gezielt grillen**, bis klare, umsetzbare Antworten vorliegen — nicht
> einfach selbst festlegen.

- **Zufällige Anzeige der Nummern in der Gesamtübersicht:** Sollen die Türchen im Grid in **zufälliger
  Reihenfolge** angeordnet sein (Nummern durcheinander, wie bei echten Adventskalendern) oder **geordnet
  1–24**? Falls zufällig: einmal fix pro Spiel/Session gemischt oder bei jedem Reload neu? Wie wirkt sich
  das auf die sequenzielle Freischaltung und das Wiederfinden des aktuellen Türchens aus?
- **Belohnung nach einzelnen Türchen:** Wie genau sieht die „kleine Belohnung“ pro Türchen aus — nur Text/
  Emoji, oder auch Bild/Animation/kleiner Effekt? Gleich für alle Türchen oder je Türchen individuell?
  Wie lange/wie wird sie angezeigt (Overlay, im Türchen, Toast)?
- **Design:** Welche optische Richtung soll der Kalender haben (Stil, Farbwelt, Stimmung, Illustrationen vs.
  schlicht)? Gibt es Vorbilder/Referenzen? Was ist Pflicht, was „nice to have“?

## 11. Epic-Zuschnitt (2 Pflicht + 1 optional → 2–3 h)

- **Epic 1 — Kalender & Quiz-Kern:** unregelmäßiges 24er-Grid (24 am größten), Zustände, `mc`-Fragen,
  richtig/falsch-Logik, sequenzielle Freischaltung, kleine Belohnung je Türchen, einfache Persistenz.
- **Epic 2 — Datums-Logik, Mini-Games & Finale:** `DATE_LOCK_ENABLED` + Nachhol-Logik, `text`- und
  `speedclick`-Aufgaben, robuste Persistenz, großes weihnachtliches **Finale** am 24. *(Stretch: `shooter`.)*
- **Epic 3 (optional, mit Backend) — Accounts & Profile:** leichte Profile + Fortschritt pro Profil über
  json-server, Familien-Mehrspieler; `localStorage`-Fallback bleibt erhalten.
