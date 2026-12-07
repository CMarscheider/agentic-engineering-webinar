# Projekt-Spec: 🃏 Farbkreis — Kartenfarben-Duell

> Diese Spec beschreibt, **was** gebaut werden soll — nicht, wie du es tippst.
> Deine Aufgabe im Workshop: die Spec einmal mit dem Agenten **härten** (`/grilling`) und ihn sie dann
> **autonom Epic für Epic** umsetzen lassen. Du prüfst (reviewst) nach **jedem** Epic. Mehr machst du
> nicht manuell. Siehe [`README.md`](../README.md) für den Ablauf.

> **Hinweis zur Idee/IP:** Die Idee eines Kollegen war ein "UNO"-Spiel. Die zugrunde liegende **Spielmechanik**
> (Farben/Zahlen matchen, Sonderkarten wie Skip/Reverse/Draw-Two/Wild) ist reine Spielregel und **nicht**
> urheberrechtlich geschützt — ähnliche Kartenspiele gibt es zuhauf als freie Umsetzungen. Geschützt sind
> **Name "UNO"** (Marke von Mattel) und die **konkrete Kartengrafik**. Dieses Projekt heißt daher bewusst
> **"Farbkreis"**, nutzt ein **eigenes, neutrales Kartendesign** (siehe Abschnitt 9) und referenziert "UNO"
> nirgends im Produkt selbst — nur hier in der Spec als Herkunfts-Kontext.

---

## 0. Besonderheit dieses dritten Projekts

Im Unterschied zum Adventskalender-Quiz und zur Sylvester-Feuerwerk-Batterie ist **Farbkreis** bewusst
**nicht jahreszeitlich/thematisch gebunden** — ein klassisches, zeitlos spielbares Kartenspiel-Projekt.
Es eignet sich daher auch **außerhalb des Dezember-Workshops** und ist als Ausgangspunkt für eine
**spätere Multiplayer-Erweiterung** (z. B. für ein Webinar) angelegt — diese Erweiterung ist hier nur
**skizziert**, nicht Teil des Workshop-Umfangs (siehe Abschnitt 7).

## 1. Idee in einem Satz

Ein digitales Shedding-Kartenspiel (à la klassisches Farben-/Zahlen-Kartenspiel): Spieler:in tritt gegen
**1–3 Bot-Gegner** an und muss als Erste(r) alle Handkarten loswerden, indem passende Farbe/Zahl/Symbol
gelegt wird — Sonderkarten drehen die Runde, überspringen Gegner oder zwingen zum Nachziehen.

## 2. Zielbild / Pitch

- Spielbar im Browser, eine komplette Partie in wenigen Minuten.
- Klassisches, sofort verständliches Spielprinzip — kein Tutorial nötig für alle, die das Spielprinzip kennen.
- Spannung durch Sonderkarten (Skip, Reverse, Draw Two, Wild, Wild Draw Four) und den **"Farbkreis-Ruf"**
  (eigene Bezeichnung für den UNO-typischen Ein-Karte-übrig-Ruf, Abschnitt 3.6).
- Bots spielen plausibel genug, dass eine Partie sich nicht wie reines Zufallsklicken anfühlt.
- Eine Partie ist in sich abgeschlossen (kein Fortschritt/Persistenz über Tage nötig wie bei den
  Saison-Projekten) — **Rundenergebnis** zählt, nicht ein Kalender-Fortschritt.

## 3. Kern-Features (Must-have)

1. **Spielaufbau:** 1 menschliche Spielerin + 1–3 Bots (konfigurierbar, Default 2 Bots → 3 Spieler gesamt).
   Jede(r) startet mit **7 Handkarten**, Rest bildet den **Nachziehstapel**, eine Karte offen als
   **Ablagestapel-Start** (falls Sonderkarte als Startkarte gezogen: einfache Regel wählen, z. B. neu ziehen
   bei Wild Draw Four, sonst Effekt sofort anwenden — Detail in `/grilling` klären).
2. **Kartenanzeige:** Eigene Hand immer sichtbar, Bot-Hände nur als **Kartenrückseiten mit Anzahl**.
   Ablagestapel zeigt die zuletzt gelegte Karte; aktuelle Farbe ist jederzeit klar erkennbar (auch nach Wild).
3. **Zug-Logik:** Am Zug muss eine Karte gelegt werden, die in **Farbe ODER Zahl/Symbol** zur obersten
   Ablagestapel-Karte passt, oder eine **Wild-Karte**. Keine passende Karte → **ziehen** (eine Karte,
   optional direkt spielen falls passend — Hausregel-Entscheidung in `/grilling`).
4. **Sonderkarten-Effekte:**
   - **Skip:** nächste(r) Spieler:in setzt aus.
   - **Reverse:** Spielrichtung dreht sich um (bei 2 Spielern wirkt wie Skip).
   - **Draw Two:** nächste(r) Spieler:in zieht 2 Karten und setzt aus.
   - **Wild:** aktuelle Farbe wird frei gewählt.
   - **Wild Draw Four:** Farbe frei wählbar, nächste(r) zieht 4 Karten und setzt aus.
5. **Bot-Verhalten:** Bots wählen unter ihren spielbaren Karten eine aus (einfache Heuristik: Sonderkarten
   bevorzugt einsetzen, sonst Farbe halten, die sie am häufigsten auf der Hand haben; bei Wild die
   häufigste eigene Farbe wählen). Kein Blick in fremde Hände (keine "Cheating-KI").
6. **Farbkreis-Ruf (Ein-Karte-Warnung):** Sobald eine Spielpartei nur noch **eine Handkarte** hat, muss
   **"Farbkreis!" gerufen werden (Button/Klick)** — vergisst die menschliche Spielerin es vor dem nächsten
   fremden Zug, zieht sie **2 Strafkarten** (klassische UNO-Hausregel, hier neutral benannt). Bots rufen es
   automatisch korrekt (kein Bot-Bug als Spielmechanik).
7. **Rundenende:** Wer zuerst **0 Karten** hat, gewinnt die Runde. Klarer Gewinn-Screen mit Option
   **"Neue Runde"**.
8. **Keine Zeit-/Datums-Logik nötig** (im Unterschied zu den Saison-Projekten) — das Spiel ist jederzeit
   komplett spielbar, Abschnitt 5 entfällt inhaltlich (siehe dort).

## 4. Datenmodell

Kartendaten sind als **Code-Konstante** (kein externes JSON/Backend nötig, da keine Persistenz über
Sitzungen hinweg gefordert ist — siehe Abschnitt 8). Vorschlag für eine Karte:

```json
{
  "id": "red-7",
  "color": "red",
  "type": "number",
  "value": 7
}
```

```json
{
  "id": "wild-draw-four",
  "color": "wild",
  "type": "wild-draw-four",
  "value": null
}
```

- `color`: `red | yellow | green | blue | wild` (neutrale eigene Farbpalette, siehe Abschnitt 9 — **keine**
  1:1-Übernahme der Mattel-Kartenoptik).
- `type`: `number | skip | reverse | draw-two | wild | wild-draw-four`.
- Standard-Kartenset (pro Farbe, analog zum klassischen Vorbild als **Mengen-Verhältnis**, nicht als Zitat):
  eine 0, je zwei 1–9, je zwei Skip/Reverse/Draw-Two pro Farbe, plus 4× Wild und 4× Wild-Draw-Four
  (Gesamt 108 Karten) — exakte Stückzahlen sind Implementierungsdetail, kein Pflicht-Zitat.

## 5. Zeit-/Ablauf-Logik

**Entfällt bewusst** für dieses Projekt — anders als Adventskalender/Sylvester gibt es keine
Datums-/Uhrzeit-Freischaltung. Der einzige "Ablauf" ist der **Rundenzyklus** einer Partie
(Start → Züge im Wechsel → Rundenende → optional neue Runde), der in Abschnitt 3 beschrieben ist.

## 6. Aufgaben-/Interaktions-Typen

Kein Frage-Antwort-Schema wie bei den Saison-Projekten — die Interaktion **ist** das Spiel selbst:

- **Karte spielen:** Klick/Tap auf eine spielbare Handkarte.
- **Farbwahl-Dialog:** Nach Wild/Wild Draw Four erscheint eine kleine Farbauswahl (4 Farben).
- **Ziehen:** Button "Karte ziehen", wenn keine passende Karte vorhanden ist (oder freiwillig, falls als
  Hausregel erlaubt — Detail `/grilling`).
- **Farbkreis-Ruf:** Button, der nur erscheint/aktiv ist, wenn genau 1 Handkarte übrig ist.

> Optional (Stretch, falls Zeit reicht): kurze **Erklär-Tooltips** pro Sonderkarte für Spieler:innen, die das
> Prinzip nicht kennen.

## 7. Optionale Erweiterungen

### 7.1 Multiplayer-Ausblick (nur Skizze — **kein** Workshop-Umfang, Epic 3)

Für eine **spätere Weiterentwicklung** (z. B. Webinar) ist folgender Ansatz denkbar, hier **nur grob
skizziert**, damit die Architektur aus Epic 1/2 nicht im Weg steht:

- **Grundidee:** Statt lokaler Bots treten **echte Mitspieler:innen** über eine **Lobby** (Raum-Code) an.
- **Technischer Ansatz (Vorschlag, nicht festgelegt):**
  - Leichtgewichtig: **Polling gegen json-server** (Spielzustand als Dokument, alle paar Sekunden abfragen)
    — einfach, aber nicht echtzeit-nah.
  - Besser: **WebSockets** (z. B. kleiner Node/Socket.io-Server oder Django Channels) für Echtzeit-Züge.
- **Wichtigste Voraussetzung aus Epic 1/2:** Die **Spiellogik** (gültige Züge, Effekte, Rundenende) muss
  bereits so geschrieben sein, dass sie **unabhängig von der Eingabequelle** (lokaler Bot-Klick vs.
  Netzwerk-Nachricht) denselben Spielzustand erzeugt — d. h. **Spiellogik von UI/Input entkoppeln**
  (reine Funktionen/State-Machine, kein Spiellogik-Code direkt im Klick-Handler).
- Dieses Epic wird **nicht** im Rahmen des Workshops gebaut — es ist eine architektonische Leitplanke für
  Epic 1/2 und ein Ausblick für eine mögliche Webinar-Folge-Session.

### 7.2 Weitere denkbare Erweiterungen (noch unverbindlicher als 7.1)

- Statistik (Siege pro Spieler:in über mehrere Runden, nur `localStorage`).
- Schwierigkeitsgrad-Auswahl für Bots.
- Soundeffekte beim Kartenlegen.

## 8. Akzeptanzkriterien (verifizierbar — Grundlage für `/verify`)

- [ ] Partie startet mit korrekter Kartenverteilung (7 Handkarten je Spielpartei, 1 offene Ablagekarte).
- [ ] Nur **spielbare** Karten (Farbe/Zahl/Symbol passend oder Wild) lassen sich tatsächlich legen;
      nicht-passende Karten sind sichtbar nicht anklickbar/deaktiviert.
- [ ] **Skip, Reverse, Draw Two** lösen jeweils den korrekten Effekt beim/für den nächsten Zug aus.
- [ ] **Wild / Wild Draw Four** öffnen den Farbwahl-Dialog; gewählte Farbe gilt danach als aktuelle Farbe.
- [ ] Ohne passende Karte lässt sich **ziehen**; nach dem Ziehen ist der Zug korrekt beendet bzw. die
      gezogene Karte spielbar (je nach in `/grilling` entschiedener Hausregel).
- [ ] Bei **genau 1 Handkarte** erscheint die Möglichkeit, **"Farbkreis" zu rufen**; vergessen vor dem
      nächsten fremden Zug → **2 Strafkarten**.
- [ ] Wer zuerst **0 Karten** hat, wird klar als Gewinner:in angezeigt; **"Neue Runde"** setzt den
      Spielzustand sauber zurück.
- [ ] Bots ziehen/spielen nur mit **Kenntnis ihrer eigenen Hand** (keine Information über fremde Hände im
      Code sichtbar/nutzbar).
- [ ] Spielbar mit **1–3 Bots** (Spieleranzahl vor Rundenstart wählbar).

## 9. Accessibility (WCAG 2.1 AA, workshop-gerecht)

- Farben **nicht** als einziges Unterscheidungsmerkmal — zusätzlich Symbol/Buchstabe pro Farbe
  (z. B. kleines Icon oder Kürzel), da Rot/Grün/Gelb/Blau für farbsehschwache Spieler:innen schwer
  unterscheidbar sein können.
- Karten & Buttons per **Tastatur** bedienbar (sichtbarer Fokus, Enter/Space), inkl. Farbwahl-Dialog.
- Zugstatus ("du bist dran" / "Bot X ist dran") über `aria-live` ansagen.
- Ausreichender Kontrast (4.5:1) zwischen Kartenfarbe und Symbol/Text.
- Eigenes neutrales Kartendesign (siehe IP-Hinweis oben) — **nicht** die klassische Mattel-Farbpalette/
  -Typografie 1:1 kopieren, eigene, aber klar unterscheidbare 4 Farben + Icon-Set verwenden.

## 10. Stack (nach eigenem Level wählbar)

Alle Stacks der Weiterbildung sind erlaubt — jede/r nach Level:

- **Empfohlen:** **HTML/CSS/JS** — reine Client-Logik, **kein Backend nötig** für Epic 1/2 (kompletter
  Spielzustand lebt im Browser-Speicher einer Sitzung, keine Cross-Device-Persistenz gefordert).
- **Auch möglich:** **Vite + TypeScript** (empfehlenswert, da die Spiellogik gut typisierbar ist),
  **Angular**, oder **Python/Django** (falls Epic 3/Multiplayer früh mitgedacht werden soll).

Sichtbare Texte auf **Deutsch**, Code & Bezeichner auf **Englisch**.

## 11. Epic-Zuschnitt (2 Pflicht + 1 optional/Ausblick → 2–3 h)

- **Epic 1 — Spiel-Kern & Regeln:** Kartenverteilung, Hand-/Ablagestapel-Anzeige, Zug-Logik
  (Farbe/Zahl/Symbol-Matching), alle Sonderkarten-Effekte (Skip/Reverse/Draw-Two/Wild/Wild-Draw-Four),
  Ziehen ohne passende Karte, Rundenende & "Neue Runde". Spiellogik bewusst **entkoppelt** von der
  UI geschrieben (State-Machine/reine Funktionen), damit Epic 3 später andockbar ist.
- **Epic 2 — Bots & Farbkreis-Ruf:** 1–3 konfigurierbare Bot-Gegner mit einfacher Heuristik, "Farbkreis"-Ruf
  inkl. Strafkarten-Logik, Accessibility-Durchgang (Farbunabhängigkeit, Tastatur, `aria-live`), eigenes
  neutrales Kartendesign (Design-Skill-Durchgang). *(Stretch: Schwierigkeitsgrad, Erklär-Tooltips.)*
- **Epic 3 (optional, nur Ausblick/Architektur-Leitplanke, nicht im Workshop gebaut) —
  Multiplayer-Vorbereitung:** siehe Abschnitt 7.1 — dient nur dazu, Epic 1 sauber zu schneiden, nicht dazu,
  tatsächlich Netzwerkcode zu schreiben.
