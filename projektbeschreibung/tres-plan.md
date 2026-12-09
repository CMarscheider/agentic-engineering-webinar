# Projekt-Spec: 🃏 tres — Kartenfarben-Duell

> Diese Spec beschreibt, **was** gebaut werden soll — nicht, wie du es tippst.
> Deine Aufgabe im Workshop: die Spec einmal mit dem Agenten **härten** (`/grilling`) und ihn sie dann
> **autonom Epic für Epic** umsetzen lassen. Du prüfst (reviewst) nach **jedem** Epic. Mehr machst du
> nicht manuell. Siehe [`README.md`](../README.md) für den Ablauf.

> **Hinweis zur Idee/IP:** Als Vorlage und Orientierung dient das bekannte Kartenspiel **"UNO"**. Die
> zugrunde liegende **Spielmechanik** (Farben/Zahlen matchen, Sonderkarten wie Skip/Reverse/Draw-Two/Wild)
> ist reine Spielregel und **nicht** urheberrechtlich geschützt — ähnliche Kartenspiele gibt es zuhauf als
> freie Umsetzungen. Geschützt sind **Name "UNO"** (Marke von Mattel) und die **konkrete Kartengrafik**.
> Dieses Projekt ist daher eine **urheberrechtsfreie, eigenständige Umsetzung**: Es heißt **"tres"**, nutzt
> ein **eigenes, neutrales Kartendesign** (siehe Abschnitt 9) und referenziert "UNO" nirgends im Produkt
> selbst — nur hier in der Spec als Orientierung.

---

## 0. Besonderheit dieses dritten Projekts

Im Unterschied zum Adventskalender-Quiz und zur Sylvester-Feuerwerk-Batterie ist **tres** bewusst
**nicht jahreszeitlich/thematisch gebunden** — ein klassisches, zeitlos spielbares Kartenspiel-Projekt.
Es eignet sich daher auch **außerhalb des Dezember-Workshops**.

Außerdem ist es das Projekt mit einem **offenen dritten Epic**: Epic 1 und 2 sind fest vorbereitet.
Epic 3 ist **kein fertiger Auftrag**, sondern die Chance, ein **eigenes Feature selbstständig zu
spezifizieren und umzusetzen** — nach dem gleichen Muster (grillen → Spec → `/implement-spec`). Als
Ausgangsidee dient ein **Multiplayer-Modus**, er ist aber **optional** (siehe Abschnitte 7 und 11).

## 1. Idee in einem Satz

Ein digitales Shedding-Kartenspiel (à la klassisches Farben-/Zahlen-Kartenspiel): Spieler:in tritt gegen
**1–3 Bot-Gegner** an und muss als Erste(r) alle Handkarten loswerden, indem passende Farbe/Zahl/Symbol
gelegt wird — Sonderkarten drehen die Runde, überspringen Gegner oder zwingen zum Nachziehen.

## 2. Zielbild / Pitch

- Spielbar im Browser, eine komplette Partie in wenigen Minuten.
- Klassisches, sofort verständliches Spielprinzip — kein Tutorial nötig für alle, die das Spielprinzip kennen.
- Spannung durch Sonderkarten (Skip, Reverse, Draw Two, Wild, Wild Draw Four), das **Stapeln von
  Draw-Karten** und den **"Tres!"-Ruf** (eigene Bezeichnung für den UNO-typischen Ein-Karte-übrig-Ruf,
  Abschnitt 3.6).
- Bots spielen plausibel genug, dass eine Partie sich nicht wie reines Zufallsklicken anfühlt.
- Eine Partie ist in sich abgeschlossen (kein Fortschritt/Persistenz über Tage nötig wie bei den
  Saison-Projekten) — **Rundenergebnis** zählt, nicht ein Kalender-Fortschritt.

## 3. Kern-Features (Must-have)

Die folgenden Regeln sind **verbindlich**.

1. **Spielaufbau:** 1 menschlicher Spieler + 1–3 Bots (konfigurierbar, Default 2 Bots → 3 Spieler gesamt).
   Jede(r) startet mit **7 Handkarten**, Rest bildet den **Nachziehstapel**, eine Karte offen als
   **Ablagestapel-Start**. Die Startkarte ist **immer eine Zahlkarte**: wird eine Sonderkarte gezogen,
   kommt sie zurück in den Stapel, es wird gemischt und neu gezogen.
2. **Kartenanzeige:** Eigene Hand immer sichtbar, Bot-Hände nur als **Kartenrückseiten mit Anzahl**.
   Ablagestapel zeigt die zuletzt gelegte Karte; aktuelle Farbe ist jederzeit klar erkennbar (auch nach Wild).
3. **Zug-Logik:** Am Zug muss eine Karte gelegt werden, die in **Farbe ODER Zahl/Symbol** zur obersten
   Ablagestapel-Karte passt, oder eine **Wild-Karte**. **Ziehen ist nur erlaubt, wenn keine Karte
   passt** (Button sonst deaktiviert): es wird **eine** Karte gezogen. Passt sie, darf sie **sofort
   gespielt** werden, sonst endet der Zug.
4. **Sonderkarten-Effekte:**
   - **Skip:** nächste(r) Spieler:in setzt aus.
   - **Reverse:** Spielrichtung dreht sich um (bei 2 Spielern wirkt wie Skip).
   - **Draw Two:** nächste(r) Spieler:in muss 2 Karten aufnehmen (oder stapeln, siehe unten) und setzt dann aus.
   - **Wild:** aktuelle Farbe wird frei gewählt.
   - **Wild Draw Four:** Farbe frei wählbar, nächste(r) muss 4 Karten aufnehmen (oder stapeln) und setzt
     dann aus. Es gibt **keine Einschränkung** (jederzeit legbar) und **keine Challenge**.
   - **Stapeln von Draw-Karten (erlaubt):** Liegt eine **offene Strafe** vor, darf der oder die
     Betroffene eine Draw-Karte legen, deren Strafe **gleich hoch oder höher** ist als die der obersten
     Draw-Karte, **farbunabhängig**: Draw Two auf Draw Two, Wild Draw Four auf Draw Two und Wild Draw
     Four auf Wild Draw Four sind erlaubt — **Draw Two auf Wild Draw Four ist nicht erlaubt**. Die
     Strafen **addieren sich** (z. B. 2 + 2 + 4 = 8). Die zuletzt gelegte Karte bestimmt die aktuelle
     Farbe (bei Wild Draw Four per Farbwahl).
     Bei offener Strafe gibt es **genau zwei Optionen**: eine Draw-Karte **stapeln** oder
     **"Strafe aufnehmen (N Karten)"** — danach setzt man aus und die Strafe ist erledigt. Das gilt
     auch, wenn andere Karten passen würden; Zahl-, Skip-, Reverse- und Wild-Karten sind dann **nicht
     legbar** und "Karte ziehen" steht nicht zur Verfügung.
5. **Bot-Verhalten:** Bots wählen unter ihren spielbaren Karten eine aus (einfache Heuristik: Sonderkarten
   bevorzugt einsetzen, sonst Farbe halten, die sie am häufigsten auf der Hand haben; bei Wild die
   häufigste eigene Farbe wählen). **Bei offener Strafe stapeln Bots immer, wenn sie können**
   (Draw Two vor Wild Draw Four), sonst nehmen sie die Strafe auf. Kein Blick in fremde Hände (keine
   "Cheating-KI").
6. **"Tres!"-Ruf (Ein-Karte-Warnung):** Nach dem Legen der **vorletzten** Karte erscheint der
   **"Tres!"-Button**. Er bleibt aktiv, bis der **nächste Spieler seinen Zug beginnt**. Wird er in
   dieser Zeit nicht geklickt, zieht die menschliche Spielerin **2 Strafkarten**. Ändert sich die
   Handkartenzahl vorher durch eine Strafe (Draw Two / Wild Draw Four eines Gegners), verfällt der Ruf.
   Bots rufen automatisch korrekt (kein Bot-Bug als Spielmechanik).
7. **Rundenende:** Wer zuerst **0 Karten** hat, gewinnt die Runde — auch dann, wenn die letzte Karte
   eine Draw-Karte ist (die Strafe verfällt dann). Klarer Gewinn-Screen mit Option **"Neue Runde"**,
   die den Spielzustand sauber zurücksetzt. Es gibt **nur Einzelrunden**: keine Punktezählung, keine
   Persistenz.
8. **Nachziehstapel leer:** Der Ablagestapel (ohne die oberste Karte) wird **neu gemischt** und wird zum
   neuen Nachziehstapel; zuvor gewählte Wild-Farben der Karten werden zurückgesetzt. Ist danach nichts
   mehr da, wird keine Karte gezogen und der Zug endet normal. Reicht der Stapel für eine Strafe nicht
   aus, werden so viele Karten gezogen, wie vorhanden sind.
9. **Keine Zeit-/Datums-Logik nötig** (im Unterschied zu den Saison-Projekten) — das Spiel ist jederzeit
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
- **Ziehen:** Button "Karte ziehen", **nur aktiv, wenn keine passende Karte vorhanden ist** und keine
  Strafe offen ist.
- **Strafe aufnehmen:** Button "Strafe aufnehmen (N Karten)", nur sichtbar/aktiv bei offener Strafe
  (Alternative zum Stapeln).
- **"Tres!"-Ruf:** Button, der nur erscheint/aktiv ist, wenn genau 1 Handkarte übrig ist (siehe 3.6).

> Optional (Stretch, falls Zeit reicht): kurze **Erklär-Tooltips** pro Sonderkarte für Spieler:innen, die das
> Prinzip nicht kennen.

## 7. Optionale Erweiterungen

### 7.1 Multiplayer — optionale Erweiterung (Epic 3)

Multiplayer ist **nicht** ausgeschlossen und auch **kein Pflichtteil**, sondern eine **optionale
Erweiterung**, die du selbst planst und baust. Die **Spielregeln** aus Epic 1/2 liegen in eigenen
Funktionen (Abschnitt 10), an die ein Mehrspieler-Modus andocken kann. Wie viel Umbau dafür nötig ist
und welche Umsetzung für dich realistisch ist, hängt von **deinem Stack, deinem Kenntnisstand und deinen
Ressourcen** (z. B. nur statischer Webspace vs. eigene VM) ab — das klärt der Agent zu Beginn von Epic 3
mit dir, bevor die eigentliche Planung startet (siehe Abschnitt 11).

**Ausgangsidee (nur als Anstoß, nicht als Vorgabe):** Statt lokaler Bots treten echte Mitspieler:innen
gegeneinander an, z. B. über einen Raum-Code. **Wie** das aussieht — Aufbau, Technologien, Umfang,
Abgrenzung — entscheidest **du** in der Planungs-Session mit dem Agenten (siehe Abschnitt 11, Epic 3).

**Hinweise für die Planung des Mehrspieler-Modus (für den Agenten — zum Lückenfinden, keine Fragenliste zum
Vorlesen):**

- **Spielzustand braucht einen Vermittler.** Reiner statischer Webspace kann keinen Zustand zwischen
  Geräten verteilen. Es braucht einen Echtzeit-Dienst (z. B. Backend-as-a-Service) oder einen eigenen
  Server; ohne beides bleiben nur Direktverbindungen zwischen den Geräten (z. B. WebRTC) mit deutlich
  schwächerem Schutz fremder Hände. Dienst-Limits und Tarife selbst recherchieren.
- **Wer führt die Regeln aus?** Auf einem eigenen Server kann das serverseitig geschehen, sodass kein
  Client fremde Hände sieht. Ohne Server müsste ein Spieler-Client (der „Host") die Regeln ausführen — er
  kennt dann alle Hände. Diese Abweichung von der Leitplanke muss die Person verstehen und als ADR
  festhalten. In beiden Fällen bleibt die Spiellogik die einzige Quelle der Regeln.
- **Bot-Logik wiederverwenden:** Bots entscheiden nur mit ihrer eigenen Sicht auf das Spiel. Das passt
  zum Auffüllen freier Plätze und zum Ersatz bei ausgefallenen Mitspielern.
- **Themen, die im Einzelspiel keine Rolle spielten und in der Planung nicht fehlen sollten:** der
  „Tres!"-Ruf für mehrere Menschen · Verbindungsabbruch und Wiedereinstieg · untätige Spieler (Zug-Limit) ·
  Ausfall des Hosts bzw. Spielleiters · Raum-Code, Beitritt und Lebensdauer eines Raums · Bedienung auf dem
  Handy · Mindest- und Höchstzahl der Spieler und Bot-Auffüllung · Umfang (z. B. kein Chat, keine Konten).
- **Testbarkeit:** Echtzeit-Dienste sind aus manchen Umgebungen nicht erreichbar — früh klären, wie
  Regeln und Abläufe ohne den Dienst geprüft werden können (z. B. über eine austauschbare
  Übertragungsschicht) und was nur per Hand mit mehreren Geräten prüfbar ist.

### 7.2 Weitere denkbare Erweiterungen

Falls Multiplayer nicht dein Ding ist oder zu groß wirkt, kannst du Epic 3 auch mit einem dieser oder
einem ganz eigenen Feature füllen:

- Statistik (Siege pro Spieler:in über mehrere Runden, nur `localStorage`).
- Schwierigkeitsgrad-Auswahl für Bots.
- Soundeffekte beim Kartenlegen.

## Offene Fragen fürs Härten (`/grilling` muss das mit der/dem Teilnehmenden klären)

> Diese Punkte sind **bewusst noch nicht entschieden**. Beim Härten der Spec (`/grilling`) soll der Agent
> die/den Teilnehmenden hierzu **gezielt grillen**, bis klare, umsetzbare Antworten vorliegen — nicht
> einfach selbst festlegen.

- **Spielregeln anzeigen:** Sollen die Spielregeln im Produkt **angezeigt** werden (z. B. Regel-Panel,
  „Wie spielt man?“-Button, Onboarding-Screen) oder wird Regelkenntnis vorausgesetzt? Falls ja: Wo und
  wie (ausklappbares Hilfe-Overlay, eigene Seite, Tooltips pro Sonderkarte — vgl. Stretch in Abschnitt 6)?
  Wie ausführlich (Kurzreferenz vs. vollständige Regeln)?

## 8. Akzeptanzkriterien (verifizierbar — Grundlage für `/verify`)

- [ ] Partie startet mit korrekter Kartenverteilung (7 Handkarten je Spielpartei, 1 offene Ablagekarte,
      die immer eine Zahlkarte ist).
- [ ] Nur **spielbare** Karten (Farbe/Zahl/Symbol passend oder Wild) lassen sich tatsächlich legen;
      nicht-passende Karten sind sichtbar nicht anklickbar/deaktiviert.
- [ ] **Skip, Reverse, Draw Two** lösen jeweils den korrekten Effekt beim/für den nächsten Zug aus.
- [ ] **Wild / Wild Draw Four** öffnen den Farbwahl-Dialog; gewählte Farbe gilt danach als aktuelle Farbe.
- [ ] **Stapeln:** Bei offener Strafe sind nur Draw-Karten mit gleich hoher oder höherer Strafe legbar
      (Draw Two auf Wild Draw Four ist **nicht** erlaubt), farbunabhängig; die Strafen addieren sich;
      alternativ nimmt man die Strafe auf und setzt aus.
- [ ] **Ziehen** ist nur ohne passende Karte möglich; eine passende gezogene Karte lässt sich direkt
      spielen, sonst endet der Zug.
- [ ] Ist der Nachziehstapel leer, wird der Ablagestapel (ohne oberste Karte) neu gemischt; ist nichts
      mehr da, endet der Zug ohne Ziehen.
- [ ] Nach dem Legen der vorletzten Karte erscheint die Möglichkeit, **"Tres!" zu rufen**; vergessen vor
      dem Zugbeginn des nächsten Spielers → **2 Strafkarten**.
- [ ] Wer zuerst **0 Karten** hat, wird klar als Gewinner:in angezeigt; **"Neue Runde"** setzt den
      Spielzustand sauber zurück.
- [ ] Bots ziehen/spielen nur mit **Kenntnis ihrer eigenen Hand** (keine Information über fremde Hände im
      Code sichtbar/nutzbar); bei offener Strafe stapeln sie, wenn möglich.
- [ ] Spielbar mit **1–3 Bots** (Spieleranzahl vor Rundenstart wählbar).
- [ ] Die Architektur-Regeln aus Abschnitt 10 für den gewählten Stack sind eingehalten.
- [ ] **Nur TypeScript/Angular:** Die Spiellogik ist durch Unit-Tests abgedeckt (Matching, Sonderkarten,
      Stapeln, Ruf-Strafe, Nachmischen, Rundenende); die Tests laufen durch.
- [ ] **Nur HTML/CSS/JS:** Alle oben genannten Regeln wurden im Browser von Hand durchgespielt bzw.
      geprüft (keine automatisierten Tests nötig).

## 9. Accessibility (WCAG 2.1 AA, workshop-gerecht)

- Farben **nicht** als einziges Unterscheidungsmerkmal — zusätzlich Symbol/Buchstabe pro Farbe
  (z. B. kleines Icon oder Kürzel), da Rot/Grün/Gelb/Blau für farbsehschwache Spieler:innen schwer
  unterscheidbar sein können.
- Karten & Buttons per **Tastatur** bedienbar (sichtbarer Fokus, Enter/Space), inkl. Farbwahl-Dialog.
- Zugstatus ("du bist dran" / "Bot X ist dran") über `aria-live` ansagen.
- Ausreichender Kontrast (4.5:1) zwischen Kartenfarbe und Symbol/Text.
- Eigenes neutrales Kartendesign (siehe IP-Hinweis oben) — **nicht** die klassische Mattel-Farbpalette/
  -Typografie 1:1 kopieren, eigene, aber klar unterscheidbare 4 Farben + Icon-Set verwenden.

## 10. Stack & Architektur

Der Stack richtet sich nach dem **eigenen Level**. Der Agent fragt **zu Beginn von Epic 1** nach der
gewählten Stufe und hält sie in einem ADR fest.

- **TypeScript / Angular — empfohlen**, falls du schon so weit bist. Die Spiellogik lässt sich gut
  typisieren. Angular nutzt inzwischen **Vitest** als Standard-Testrunner (alternativ Vite + TypeScript,
  ebenfalls mit Vitest).
- **HTML/CSS/JS — sonst die Wahl**: reine Client-Logik, **kein Backend nötig** für Epic 1/2 (kompletter
  Spielzustand lebt im Browser-Speicher einer Sitzung, keine Cross-Device-Persistenz gefordert).
  Die Zielgruppe sind meist **Programmier-Einsteiger** — die Struktur soll deshalb so einfach und
  nachvollziehbar wie möglich bleiben.

**Architektur-Regeln TypeScript / Angular (verbindlich):** Die **Spiellogik** (gültige Züge, Effekte,
Stapeln, Ruf, Rundenende) liegt in einer **eigenen Datei ohne DOM- und Angular-Abhängigkeit** als
**reine Funktionen / State-Machine** (State rein → neuer State raus). Kein Spiellogik-Code in
Klick-Handlern oder Komponenten. Das macht sie per Vitest testbar und ist die Grundlage für Epic 3.

**Architektur-Regeln HTML/CSS/JS (verbindlich):**
- **Keine ES-Module** (kein `import`/`export`, kein `type="module"`): Skripte werden klassisch per
  `<script src="...">` eingebunden. Mehrere Dateien sind in Ordnung, z. B. eine für Kartendaten, eine
  für Spielregeln, eine für Anzeige.
- **Keine Abschottung vom DOM:** Die Funktionen dürfen direkt auf das DOM zugreifen. Es gibt keine
  Pflicht, die Logik DOM-frei zu halten, und keine automatisierten Unit-Tests.
- **Event-Listener direkt im HTML** setzen, wo es sinnvoll ist (z. B. `onclick="playCard(3)"`,
  `onclick="drawCard()"`); `addEventListener` nur dort, wo es nicht anders geht (z. B. Tastatur-Handling).
- **Einsteigerfreundlich:** einfacher Spielzustand in wenigen globalen Variablen oder einem zentralen
  `game`-Objekt, sprechende Funktionsnamen, Kommentare nur wo nötig.
- **Sauberer Stil trotzdem:** **kurze Funktionen** mit nur einer Aufgabe; **HTML und JS-Logik trennen**,
  z. B. durch **Template-Funktionen**, die HTML-Strings für Karte, Hand, Ablagestapel oder Dialog
  zurückgeben (`renderCard(card)`, `renderHand()`), statt HTML mitten in der Spiellogik
  zusammenzubauen; keine Magic Numbers und Strings (Konstanten benutzen).

Sichtbare Texte auf **Deutsch**, Code & Bezeichner auf **Englisch**.

## 11. Epic-Zuschnitt (2 Pflicht + 1 optional/eigenes Feature → 2–3 h)

- **Epic 1 — Spiel-Kern & Regeln:** Kartenverteilung, Hand-/Ablagestapel-Anzeige, Zug-Logik
  (Farbe/Zahl/Symbol-Matching), alle Sonderkarten-Effekte (Skip/Reverse/Draw-Two/Wild/Wild-Draw-Four)
  inkl. Stapeln und Strafe aufnehmen, Ziehen ohne passende Karte, Nachmischen, Rundenende & "Neue
  Runde". Struktur nach den Architektur-Regeln des gewählten Stacks (Abschnitt 10).
- **Epic 2 — Bots & "Tres!"-Ruf:** 1–3 konfigurierbare Bot-Gegner mit einfacher Heuristik (inkl.
  Stapeln), "Tres!"-Ruf inkl. Strafkarten-Logik, Accessibility-Durchgang (Farbunabhängigkeit, Tastatur,
  `aria-live`), eigenes neutrales Kartendesign (Design-Skill-Durchgang).
  _(Stretch: Schwierigkeitsgrad, Erklär-Tooltips.)_
- **Epic 3 (optional) — Eigenes Feature, Ausgangsidee Multiplayer:** Dieses Epic ist **bewusst nicht
  vorgeplant**. Du spezifizierst und baust es selbst, nach dem Muster von Epic 1/2.

  **Vorgehen:** Epic 3 wird nicht direkt gehärtet, sondern startet mit dem Skill **`/plan-custom-epic`**
  (`.claude/skills/plan-custom-epic/SKILL.md`). Er klärt zuerst Zielbild, Stack, Kenntnisstand und
  verfügbare Ressourcen, stellt dazu passende Umsetzungsoptionen vor und übergibt dann an `/grilling` →
  `specN.md` (`project-<name>/specs/`) → `/implement-spec`. Was für dich realistisch machbar ist, hängt von
  Stack, Kenntnisstand und Ressourcen ab (z. B. nur statischer Webspace vs. eigene VM). Für den
  Mehrspieler-Modus gelten zusätzlich die Hinweise in Abschnitt 7.1.

  **Leitplanken (gelten für jedes Epic-3-Feature):**
  - Die Spiellogik aus Epic 1/2 bleibt die **einzige Quelle der Wahrheit**; keine duplizierte
    Regel-Logik in UI, Server oder Client.
  - Epic 1 und 2 müssen **weiterhin funktionieren** (Tests laufen durch).
  - Beim Multiplayer: **Bot-Regel sinngemäß beibehalten** — kein Client darf Informationen über fremde
    Hände erhalten, die er nicht sehen dürfte. Lässt die gewählte Architektur das nicht lückenlos zu
    (siehe Hinweise in 7.1), muss die Abweichung bewusst als **ADR** festgehalten werden.
  - Eine Person darf Epic 3 auch **weglassen** oder **verkleinern**, wenn die Zeit knapp ist; Umfang und
    Ehrgeiz bestimmt sie selbst.
