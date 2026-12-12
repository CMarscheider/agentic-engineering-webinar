# Spec 6 – tres: Grill-Runde 4 für Epic 3

## Meta

- **Nummer:** 6
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `specs/spec5.md`

## Ausgangslage

Runde 3 hat entschieden: Der Raum- und Spielzustand liegt in einer Supabase-Tabelle (Q1 B), der Nachfolger übernimmt nach 3 Sekunden ohne Host-Signal (Q2 A), und der alte Host wird bei Rückkehr normaler Gast (Q3 A). Das Supabase-Projekt `tres-multiplayer` ist inzwischen angelegt (Region `eu-central-1`).

Offen sind die Folgen dieser Wahl: Wer darf welche Daten lesen (insbesondere die Hände), wer darf den Zustand schreiben, und was passiert mit alten Räumen.

**Recherche-Ergebnis (Supabase):** Anonyme Anmeldungen lassen sich pro Projekt über den Dashboard-Schalter „Allow anonymous sign-ins" aktivieren. Anonyme Nutzer:innen erhalten die Rolle `authenticated` und eine eigene `auth.uid()`; RLS-Policies und Realtime (`postgres_changes`) respektieren diese Policies. Für Variante B wäre also ein einmaliger Dashboard-Schalter plus Policies nötig — der Rest läuft im Code.

## Design-Tree dieser Runde

### Q1 – **Hand-Geheimhaltung in der Datenbank**

Wie werden die Hände geschützt, wenn der komplette Zustand in der Datenbank liegt?

- Option A: **Offen.** Der Zustand liegt in einer Zeile ohne RLS-Schutz. Wer Projekt-URL und öffentlichen anon key kennt (beides steckt im ausgelieferten Client), kann alle Räume und damit alle Hände lesen. Einfachste Variante; wird als ADR festgehalten.
- Option B: **Echte Trennung mit anonymer Anmeldung + RLS.** Jede:r meldet sich anonym an und erhält eine eigene Identität. Policies erlauben die eigene Hand nur der Eigentümer:in und dem Host; Realtime liefert nur erlaubte Zeilen. Kostet einen Dashboard-Schalter, Policies und etwas mehr Code — dafür bleiben die Hände geheim und Identität/Wiederbeitritt lösen sich gleich mit.
- Option C: **Hybrid.** In der Datenbank liegen nur öffentliche Tischdaten (Ablage, Farbe, Züge, Handanzahl, Ruf-Status). Die Hände laufen weiterhin über geheime Broadcast-Kanäle vom Host (wie in Spec 3), der Backup-Host hält sie zusätzlich im Speicher. Keine Auth nötig, aber zwei Zustandswege und die Migration hängt wieder am Backup.

➡️ Empfehlung: **B.** Sie erhält die Entscheidung aus Spec 3 (fremde Hände bleiben geheim), nutzt Supabase richtig und vereinfacht Wiederbeitritt und Spieleridentität. Der Aufwand ist einmalig und überschaubar.

**Antwort des Nutzers:** **B — Anonyme Anmeldung + RLS.**

### Q2 – **Schreibrecht auf den Zustand**

Wer darf den Spielzustand verändern?

- Option A: **Nur der Host ist Schiedsrichter.** Gäste senden ihren Zug als Anfrage (z. B. in eine `moves`-Tabelle); der Host prüft ihn mit der bestehenden Spiellogik und schreibt den neuen Zustand. Ein Schreiber, keine gleichzeitigen Änderungen, die Regeln bleiben an einer Stelle.
- Option B: **Jede:r schreibt selbst.** Gäste ändern ihren Teil des Zustands direkt. Weniger Last auf dem Host, aber zwei gleichzeitige Schreiber können sich überschreiben und die Regeln müssten im Client dupliziert werden.

➡️ Empfehlung: **A.** Passt zur bestehenden Engine, verhindert Konflikte und macht die Übergabe einfach: Der neue Host übernimmt nur die Rolle des Schreibers.

**Antwort des Nutzers:** **A — Nur der Host ist Schiedsrichter.**

### Q3 – **Raum-Lebenszyklus**

Was passiert mit den Daten eines Raums nach dem Spiel?

- Option A: **Beim Beenden löschen.** Der Host löscht Raum, Spieler und Hände, sobald die Runde endgültig verlassen wird. Verwaiste Räume (Host schließt den Tab) bleiben zunächst liegen und werden bei Bedarf manuell entfernt — kein automatischer Aufräumjob in diesem Epic.
- Option B: **Automatisch nach 24 Stunden.** Ein geplanter Aufräumjob (Scheduled Function oder `pg_cron`) löscht alte Räume. Sauberer, aber zusätzliche Einrichtung.
- Option C: **Nichts löschen.** Daten bleiben dauerhaft in der Datenbank.

➡️ Empfehlung: **A.** Kein Extra-Setup, und für ein Freundschaftsspiel reicht manuelles Aufräumen. Ein automatischer Job kann später ergänzt werden.

**Antwort des Nutzers:** **A — Beim Beenden löschen; verwaiste Räume bei Bedarf manuell.**

## Beschlüsse

1. **Hand-Geheimhaltung (Q1 B):** Anonyme Supabase-Anmeldung plus RLS. Eigene Hände sind nur für die Eigentümer:in und den aktuellen Host lesbar; Realtime respektiert die Policies. Voraussetzung: Der Dashboard-Schalter „Allow anonymous sign-ins" wird aktiviert.
2. **Schreibrecht (Q2 A):** Nur der Host schreibt den Spielzustand. Gäste senden Züge als Anfrage; der Host prüft sie und schreibt das Ergebnis.
3. **Raum-Lebenszyklus (Q3 A):** Räume werden beim endgültigen Beenden gelöscht. Verwaiste Räume bleiben liegen und werden bei Bedarf manuell entfernt; kein automatischer Aufräumjob in diesem Epic.

## Frontier / Nächste Runde

**Die Frontier ist leer.** Alle Entscheidungen für Epic 3 sind getroffen.

Folgen der Beschlüsse, die als ADR dokumentiert und im Code umgesetzt werden (keine weiteren Nutzer-Entscheidungen):

- **Identität und Wiederbeitritt:** Die Supabase-Session (anonym) ersetzt den bisherigen eigenen Token; sie wird im Browser gespeichert und erlaubt den Wiederbeitritt per Code.
- **Host-Übernahme:** Der Host schreibt regelmäßig einen Heartbeat in den Raum. Bleibt er 3 Sekunden aus, kann ein verbleibender Spieler per abgesicherter Datenbankfunktion (RPC) die Host-Rolle übernehmen; der alte Host verliert die Schreib- und Leserechte für fremde Hände und wird bei Rückkehr normaler Gast.
- **Schema:** `rooms` (Code, Host, Heartbeat, Spielstatus), `players` (anonyme Identität, Name, Platz, Rolle), `hands` (nur für Eigentümer:in und Host lesbar), `moves` (Zug-Anfragen der Gäste).
- **Aufräumen:** Löschen beim Beenden des Raums; verwaiste Räume bleiben bis zur manuellen Entfernung.
- **Offene Voraussetzung (Nutzeraktion):** „Allow anonymous sign-ins" im Supabase-Dashboard aktivieren, bevor der Mehrspieler-Modus getestet werden kann.

Nächster Schritt: `/implement-spec` mit Epic 3, sobald der Nutzer das gemeinsame Verständnis bestätigt hat.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Regeln, Start/Spieleranzahl, Optik, Responsive | Abgeschlossen |
| spec2.md | Grill-Runde 2: Rundenwechsel, Pause bei Regeln, Design-Konkretisierung | Abgeschlossen |
| spec3.md | Grill-Runde 1 für Epic 3: Multiplayer, Supabase, Hosting | Abgeschlossen |
| spec4.md | Grill-Runde 2 für Epic 3: Host-Ausfall, Lobby-Zutritt | Abgeschlossen |
| spec5.md | Grill-Runde 3 für Epic 3: Host-Migration und Hand-Geheimhaltung | Antworten eingearbeitet |
| spec6.md | Grill-Runde 4 für Epic 3: Hand-Geheimhaltung in der DB, Schreibrechte, Raum-Lebenszyklus | Antworten eingearbeitet |
