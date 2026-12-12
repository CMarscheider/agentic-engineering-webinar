# Spec 5 – tres: Grill-Runde 3 für Epic 3

## Meta

- **Nummer:** 5
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `specs/spec4.md`

## Ausgangslage

Runde 2 hat automatische Host-Migration gewählt. Ohne eigenen Server hält der Host den kompletten Spielzustand — inklusive aller Hände. Damit ein Gast übernehmen kann, muss dieser Zustand vorher bei jemand anderem liegen. Diese Runde klärt den Preis dafür und das Verhalten beim Übergang.

## Design-Tree dieser Runde

### Q1 – **Host-Migration und Hand-Geheimhaltung**

Wie kommt der Spielzustand zum Nachfolger?

- Option A: **Backup-Host.** Der Host sendet den kompletten Zustand laufend an einen designierten Nachfolger (zuerst der als Erstes beigetretene Gast, danach der nächste). Fällt der Host aus, übernimmt der Backup, führt Bots und Fristen weiter und bestimmt einen neuen Backup. Der Backup kann dabei alle Hände sehen — wie der Host. Wird als ADR dokumentiert.
- Option B: **Supabase-Datenbank als Zustandsspeicher.** Der Raumzustand liegt in einer Tabelle. Ohne zusätzliche Auth-/RLS-Arbeit pro Hand könnten alle Raumteilnehmer:innen den kompletten Zustand lesen; eine saubere Trennung bräuchte anonyme Auth, Tabellen pro Spieler:in und Policies — deutlich mehr Aufwand.
- Option C: **Keine Migration bei Absturz.** Nur ein freiwilliger Button „Host übergeben"; bei einem echten Ausfall endet der Raum (entspricht der einfacheren Variante aus Runde 2).

➡️ Empfehlung: **A.** Es ist der einzige Weg, der ohne eigenen Server und ohne Datenbank-Ausbau funktioniert. Der Preis: genau eine Vertrauensperson (der Backup) kann alle Hände sehen. Bei Freund:innen ist das meist in Ordnung; wenn nicht, müssten wir auf B ausweichen.

**Antwort des Nutzers:** **B — Supabase-Datenbank als Zustandsspeicher.** Der Raum- und Spielzustand liegt in einer Tabelle. Die Folgen für die Hand-Geheimhaltung und die Schreibrechte klärt Runde 4.

### Q2 – **Übergabezeitpunkt**

Wann übernimmt der Backup?

- Option A: **Nach 3 Sekunden** ohne Host-Signal; kurze Verbindungsaussetzer führen zu keiner Übergabe.
- Option B: **Sofort** beim ersten fehlenden Signal (schneller, aber anfällig für kurze Hänger).
- Option C: **Nach 10 Sekunden** (sehr tolerant, aber die Runde steht lange).

➡️ Empfehlung: **A.** 3 Sekunden sind lang genug, um einen Hänger von einem echten Ausfall zu unterscheiden, und kurz genug, um nicht zu warten.

**Antwort des Nutzers:** **A — Nach 3 Sekunden ohne Host-Signal.**

### Q3 – **Rückkehr des alten Hosts**

Was passiert, wenn der ursprüngliche Host nach der Übergabe zurückkommt?

- Option A: Er wird **normaler Gast** und erhält den Zustand vom neuen Host.
- Option B: Er übernimmt den Host zurück (Riskant: zwei Hosts, Zustand könnte auseinanderlaufen).
- Option C: Er kann nicht mehr beitreten.

➡️ Empfehlung: **A.** Ein Host zur Zeit; der neue Host bleibt autoritativ. Das verhindert widersprüchliche Zustände.

**Antwort des Nutzers:** **A — Er wird normaler Gast und erhält den Zustand vom neuen Host.**

## Beschlüsse

1. **Zustandsspeicher (Q1 B):** Der Raum- und Spielzustand liegt in einer Supabase-Tabelle. Die Hand-Geheimhaltung unter dieser Variante wird in Runde 4 geklärt.
2. **Übergabezeitpunkt (Q2 A):** Der Backup übernimmt nach 3 Sekunden ohne Host-Signal; kurze Aussetzer führen zu keiner Übergabe.
3. **Rückkehr des alten Hosts (Q3 A):** Er wird normaler Gast und erhält den Zustand vom neuen Host. Ein Host zur Zeit.

## Frontier / Nächste Runde

- **Hand-Geheimhaltung:** Wie werden die Hände geschützt, wenn der komplette Zustand in der Datenbank liegt (offen, anonyme Auth + RLS oder Hybrid)?
- **Schreibrecht:** Darf nur der Host den Zustand schreiben, oder jede:r seinen eigenen Zug?
- **Raum-Lebenszyklus:** Wann werden Raum- und Spieldaten wieder gelöscht?
- Danach ist die Frontier voraussichtlich leer; dann kann `/implement-spec` mit Epic 3 starten.
- Erledigt: Supabase-MCP authentifiziert, Projekt `tres-multiplayer` angelegt (Region `eu-central-1`).

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Regeln, Start/Spieleranzahl, Optik, Responsive | Abgeschlossen |
| spec2.md | Grill-Runde 2: Rundenwechsel, Pause bei Regeln, Design-Konkretisierung | Abgeschlossen |
| spec3.md | Grill-Runde 1 für Epic 3: Multiplayer, Supabase, Hosting | Abgeschlossen |
| spec4.md | Grill-Runde 2 für Epic 3: Host-Ausfall, Lobby-Zutritt | Abgeschlossen |
| spec5.md | Grill-Runde 3 für Epic 3: Host-Migration und Hand-Geheimhaltung | Antworten eingearbeitet |
| spec6.md | Grill-Runde 4 für Epic 3: Hand-Geheimhaltung in der DB, Schreibrechte, Raum-Lebenszyklus | Fragen gestellt |
