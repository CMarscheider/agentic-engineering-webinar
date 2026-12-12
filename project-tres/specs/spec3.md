# Spec 3 – tres: Grill-Runde 1 für Epic 3 (Multiplayer)

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `specs/spec1.md`, `specs/spec2.md`, `projektbeschreibung/tres-plan.md` (Abschnitte 7.1 und 11, Epic 3)

## Ausgangslage der Teilnehmerin / des Teilnehmers

- **Stack:** Angular (bestehendes Projekt), TypeScript, Vitest.
- **Kenntnisstand:** wenig eigene Bauerfahrung; Supabase/Realtime ist neu, ein Supabase-Projekt existiert noch nicht.
- **Ressourcen:** Supabase-Konto vorhanden, kostenloser Plan; der Supabase-MCP-Server ist in `.mcp.json` eingetragen und muss noch per `/mcp` authentifiziert werden. Hosting über **GitHub Pages** (statisch), keine eigene VM, kein eigener Server. Zeitrahmen: offen.
- **Gewählte Option aus `/plan-custom-epic`:** **A — Host-Modus über Supabase Realtime.** Ein Spieler ist Host und führt die bestehende Spiellogik aus; Gäste senden Züge, der Host verteilt den Zustand. Keine Konten, kein Datenbank-Schema.

## Design-Tree dieser Runde

### Q1 – **Spielerzahl und Bots**

Wie viele Plätze hat ein Raum, und wie kommen Bots ins Spiel?

- Option A: **2–4 Plätze insgesamt** (Menschen + Bots). Der Host füllt freie Plätze beim Start mit Bots; Start ist ab 2 belegten Plätzen möglich.
- Option B: Nur Menschen, keine Bots im Mehrspieler.
- Option C: Bis zu 4 Menschen, Bots nur wenn der Host sie zusätzlich hinzufügt (auch mehr als 4 Figuren).

➡️ Empfehlung: **A.** Entspricht dem bestehenden Spiel (1–3 Bots), hält die Runde auch mit wenigen Freund:innen spielbar und verhindert leere Räume.

**Antwort des Nutzers:** **A — 2–4 Plätze insgesamt, Host füllt freie Plätze mit Bots, Start ab 2 Plätzen.**

### Q2 – **Lobby und Raum-Code**

Wie erstellt und betritt man einen Raum?

- Option A: Der Host legt einen Raum an und sieht einen **6-stelligen Code**. Gäste geben Code + Namen ein und landen in der **Lobby**. Dort sieht der Host die Plätze, kann Bots hinzufügen/entfernen und „Spiel starten" drücken. **Nach dem Start sind keine neuen Gäste mehr möglich.**
- Option B: Kein Warteraum — der Host startet sofort mit Bots, Menschen können jederzeit mitten im Spiel dazukommen.
- Option C: Kein Raum-Code; man tritt über einen geteilten Link bei.

➡️ Empfehlung: **A.** Klar, einsteigerfreundlich und verhindert, dass Fremde mitten in einer Partie auftauchen. Der Link kann zusätzlich den Code enthalten.

**Antwort des Nutzers:** **A — Lobby mit 6-stelligem Code, Host startet, danach keine neuen Gäste.**

### Q3 – **Hand-Geheimhaltung**

Wie wird verhindert, dass Gäste fremde Hände sehen?

- Option A: Der Host sendet **öffentliche Tischdaten** (Ablage, Farbe, Züge, Handanzahl, Strafen, Ruf-Status) an alle. Die **eigene Hand** geht über einen **persönlichen geheimen Kanal** je Spieler:in (`room:<code>:hand:<token>`). Der Host kennt alle Hände — das wird als ADR dokumentiert.
- Option B: Der Host sendet den kompletten Zustand an alle; die Oberfläche blendet fremde Hände nur aus (einfacher, aber jede:r könnte mitlesen).
- Option C: Anonyme Supabase-Auth + private Realtime-Kanäle mit RLS (deutlich sicherer, aber viel mehr Setup).

➡️ Empfehlung: **A.** Praktikabler Schutz für ein Freundschaftsspiel; geheime Hand-Kanäle sind nicht kryptografisch abgesichert, aber deutlich besser als B und viel einfacher als C. Grenzen kommen ins ADR.

**Antwort des Nutzers:** **A — öffentliche Tischdaten plus persönlicher geheimer Hand-Kanal; Host kennt alle Hände (ADR).**

### Q4 – **Verbindungsabbruch und untätige Spieler**

Was passiert, wenn jemand die Verbindung verliert oder nicht zieht?

- Option A: **Wiederbeitritt per Code + gespeichertem Token** (im Browser). Fehlt jemand am Zug, **wartet das Spiel**; der Host kann mit „Bot übernehmen" weiterspielen. **Kein automatisches Zeitlimit.**
- Option B: Wiederbeitritt möglich; nach 60 Sekunden ohne Verbindung übernimmt automatisch ein Bot.
- Option C: Kein Wiederbeitritt — Reload bedeutet Ausscheiden; der Host kann den Platz mit einem Bot übernehmen.

➡️ Empfehlung: **A.** Verzeiht kurze Verbindungsprobleme, blockiert aber nicht dauerhaft, weil der Host eingreifen kann. Ein automatischer Timer wäre mehr Komplexität, ohne dass ihn jemand verlangt hat.

**Antwort des Nutzers:** **A — Wiederbeitritt per Token; das Spiel wartet; Host kann „Bot übernehmen"; kein Auto-Timer.**

### Q5 – **Mehrere „Tres!"-Rufe**

Wie funktioniert der Ruf, wenn mehrere Menschen nur noch eine Karte haben?

- Option A: Die Engine wird **spielerunabhängig**: Jede:r Mensch mit genau einer Karte bekommt ein eigenes 3-Sekunden-Fenster; der Host verwaltet die Fristen und sendet den Ruf-Status. Bots rufen weiterhin automatisch.
- Option B: Nur der Host darf „Tres!" rufen; Gäste nicht.
- Option C: Der Ruf entfällt im Mehrspieler.

➡️ Empfehlung: **A.** Das ist die einzige Variante, die die bestehende Regel fair auf mehrere Menschen überträgt. Die Engine-Änderung ist überschaubar (Liste offener Rufe statt eines einzelnen Flags).

**Antwort des Nutzers:** **A — eigenes 3-Sekunden-Fenster pro Mensch; Host verwaltet die Fristen; Bots rufen automatisch.**

### Q6 – **GitHub Pages**

Wie wird die App veröffentlicht?

- Option A: **GitHub Actions** baut `project-tres` und veröffentlicht `dist` auf **gh-pages**; Basis-Pfad `/agentic-engineering-webinar/`. Supabase-URL und anon key werden beim Build aus Repository-Secrets/-Variablen gesetzt.
- Option B: Manuelles Deployment mit `angular-cli-ghpages` von deinem Rechner.
- Option C: Erst nur lokal, Deployment später.

➡️ Empfehlung: **A.** Einmal eingerichtet, ist jede Änderung automatisch online; der anon key ist bei Supabase ohnehin öffentlich, die URL ist kein Geheimnis.

**Antwort des Nutzers:** **A — GitHub Actions veröffentlicht auf gh-pages; Basis-Pfad `/agentic-engineering-webinar/`.**

### Q7 – **Supabase-Projekt**

Es existiert noch kein Projekt. Soll ich es nach der MCP-Authentifizierung anlegen?

- Option A: **Ja** — Projektname `tres-multiplayer`, kostenloser Plan, Region Europa (falls abgefragt). Danach hole ich URL und anon key und lege sie in der lokalen, ignorierten Umgebungsdatei ab.
- Option B: Du legst das Projekt selbst im Supabase-Dashboard an und nennst mir nur die Projekt-URL.
- Option C: Wir warten mit dem Projekt, bis die App fertig ist.

➡️ Empfehlung: **A.** Hält die Einrichtung an einer Stelle und vermeidet Copy-Paste-Fehler.

**Antwort des Nutzers:** **A — Projekt `tres-multiplayer` per MCP anlegen, kostenloser Plan, Region Europa.**

## Beschlüsse

1. **Raum (Q1 A):** 2–4 Plätze insgesamt. Freie Plätze werden beim Start mit Bots gefüllt; Start ist ab 2 Plätzen möglich.
2. **Lobby (Q2 A):** Host legt einen Raum mit 6-stelligem Code an. Gäste treten mit Code + Namen bei; der Host sieht die Plätze, verwaltet Bots und startet. Nach dem Start sind keine neuen Gäste möglich.
3. **Hand-Geheimhaltung (Q3 A):** Öffentliche Tischdaten gehen an alle; jede:r erhält die eigene Hand über einen persönlichen geheimen Realtime-Kanal. Der Host kennt alle Hände — wird als ADR dokumentiert.
4. **Verbindungsabbruch (Q4 A):** Wiederbeitritt per Code + gespeichertem Token; fehlt jemand, wartet das Spiel; der Host kann den Platz per „Bot übernehmen" weiterführen. Kein automatisches Zeitlimit.
5. **Tres-Ruf (Q5 A):** Die Engine wird spielerunabhängig: Jede:r Mensch mit genau einer Karte bekommt ein eigenes 3-Sekunden-Fenster; der Host verwaltet die Fristen und sendet den Ruf-Status. Bots rufen automatisch.
6. **GitHub Pages (Q6 A):** GitHub Actions baut `project-tres` und veröffentlicht auf `gh-pages`; Basis-Pfad `/agentic-engineering-webinar/`. Supabase-URL und anon key kommen aus Repository-Variablen.
7. **Supabase-Projekt (Q7 A):** Nach der MCP-Authentifizierung wird `tres-multiplayer` angelegt (kostenloser Plan, Region Europa). URL und anon key werden nur lokal in einer ignorierten Umgebungsdatei abgelegt.

## Frontier / Nächste Runde

- **Host-Ausfall:** Was passiert, wenn der Host die Verbindung verliert oder den Tab schließt? (Room-Ende, Host-Wiederaufnahme oder Migration)
- **Lobby-Zutritt:** Kann jede:r mit dem Code direkt beitreten, und darf der Host Gäste vor dem Start entfernen?
- Vor der Umsetzung muss der Supabase-MCP-Server per `/mcp` authentifiziert sein.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Regeln, Start/Spieleranzahl, Optik, Responsive | Abgeschlossen |
| spec2.md | Grill-Runde 2: Rundenwechsel, Pause bei Regeln, Design-Konkretisierung | Abgeschlossen |
| spec3.md | Grill-Runde 1 für Epic 3: Multiplayer, Supabase, Hosting | Abgeschlossen |
| spec4.md | Grill-Runde 2 für Epic 3: Host-Ausfall, Lobby-Zutritt | Fragen gestellt |
