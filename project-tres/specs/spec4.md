# Spec 4 – tres: Grill-Runde 2 für Epic 3

## Meta

- **Nummer:** 4
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `specs/spec3.md`

## Ausgangslage

Runde 1 hat den Host-Modus über Supabase Realtime festgelegt: 2–4 Plätze, Lobby mit Raum-Code, geheime Hand-Kanäle, Wiederbeitritt für Gäste, eigene Tres-Fenster pro Mensch, GitHub-Pages-Deployment und ein neues Supabase-Projekt. Offen sind der Umgang mit einem Host-Ausfall und der Zutritt zur Lobby.

## Design-Tree dieser Runde

### Q1 – **Host-Ausfall**

Was passiert, wenn der Host den Tab schließt oder die Verbindung verliert?

- Option A: Der **Raum endet sofort**; Gäste sehen eine klare Meldung. Ein Reload des Hosts beendet die Runde ebenfalls.
- Option B: Der Host kann **nach einem Reload weitermachen**, weil Raum-Code und Spielzustand im `sessionStorage` liegen; die Gäste warten, bis er zurück ist. Bleibt er dauerhaft weg, können die Gäste den Raum verlassen.
- Option C: Automatische **Host-Migration** zu einem Gast (aufwändig: Zustand übertragen, Rollen wechseln, Rechte neu verteilen).

➡️ Empfehlung: **B.** Der Host ist der Spielserver; ein versehentlicher Reload soll nicht die ganze Runde zerstören. Das ist besonders beim Entwickeln wichtig, weil die Seite häufig neu lädt. Migration ist für den Workshop zu groß.

**Antwort des Nutzers:** **C — automatische Host-Migration zu einem Gast.** Die Konsequenzen für die Hand-Geheimhaltung werden in Runde 3 geklärt.

### Q2 – **Lobby-Zutritt**

Wer darf in die Lobby, und kann der Host Gäste entfernen?

- Option A: **Jede:r mit dem Code** tritt direkt bei; der Host sieht alle Gäste und kann sie **vor dem Start entfernen**.
- Option B: Beitritte müssen vom Host **bestätigt** werden (Anfrage → Annehmen).
- Option C: Kein Entfernen; wer den Code hat, bleibt.

➡️ Empfehlung: **A.** Einfach und freundschaftlich; der Code ist der Zugang, und der Host behält die Kontrolle über die Startaufstellung.

**Antwort des Nutzers:** **A — jede:r mit dem Code tritt bei; der Host kann Gäste vor dem Start entfernen.**

## Beschlüsse

1. **Host-Ausfall (Q1 C):** Automatische Host-Migration zu einem Gast. Die technische Umsetzung und die Auswirkung auf die Hand-Geheimhaltung werden in Runde 3 geklärt.
2. **Lobby-Zutritt (Q2 A):** Jede:r mit dem Code tritt direkt bei; der Host kann Gäste vor dem Start entfernen.

## Frontier / Nächste Runde

- **Host-Migration:** Ohne eigenen Server muss der designierte Nachfolger den kompletten Spielzustand kennen — inklusive aller Hände. Wie gehen wir damit um (Backup-Host, Datenbankzustand oder Rückkehr zu einer einfacheren Variante)?
- Danach ist die Frontier voraussichtlich leer.
- Voraussetzung bleibt die Supabase-MCP-Authentifizierung und das Projekt.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Regeln, Start/Spieleranzahl, Optik, Responsive | Abgeschlossen |
| spec2.md | Grill-Runde 2: Rundenwechsel, Pause bei Regeln, Design-Konkretisierung | Abgeschlossen |
| spec3.md | Grill-Runde 1 für Epic 3: Multiplayer, Supabase, Hosting | Abgeschlossen |
| spec4.md | Grill-Runde 2 für Epic 3: Host-Ausfall, Lobby-Zutritt | Abgeschlossen |
| spec5.md | Grill-Runde 3 für Epic 3: Host-Migration und Hand-Geheimhaltung | Fragen gestellt |
