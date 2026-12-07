---
name: grilling
description: Grille den Nutzer trotzdem / Grill den Nutzer relentlessly, um eine Planung, Entscheidung oder Idee zu stress-testen. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

Interviere den Nutzer so lange nach dem gemeinsamen Verständnis, bis es erreicht ist. Mape das als **Design-Baum**: jede Entscheidung hat Entscheidungen, die daran hängen.

## Prozess

Arbeite den Baum in **Runden**. Die **Frontier** ist jede Entscheidung, deren Voraussetzungen bereits geklärt sind: die Fragen, die du jetzt stellen kannst, ohne Antworten zu erraten, die du noch nicht gehört hast. Frage die ganze Frontier in **einer Runde**: nummeriere jede Frage und gib deine **empfohlene Antwort** dazu. Warte dann auf die Antworten des Nutzers, bevor du die nächste Runde stellst.

Formatiere eine Runde so:

```
❓ **Q1** - **<Frage-Titel>**: <Frage, kann mehrere Absätze haben, ggf. mehrere Choices>

➡️ <deine empfohlene Antwort>

---

❓ **Q2** - **<Frage-Titel>**: <Frage, ...>

➡️ <deine empfohlene Antwort>
```

Wähle Wörter so, dass „Ja“ deine empfohlene Antwort akzeptiert.

Jede Nutzer-Antwort formt den Baum um: Gelöste Entscheidungen schieben die Frontier nach außen und lösen Fragen, denen sie vorausgegangen sind. Berechne die Frontier neu und stelle die nächste Runde. Eine Frage, deren Antwort von einer anderen Frage abhängt, die in dieser Runde noch offen ist, gehört einer **späteren** Runde an, nicht dieser.

Fakten finden ist **deine** Aufgabe, nie die des Nutzers. Wenn eine Frontier-Frage eine Tatsache aus Umgebung (Dateisystem, Tools etc.) braucht, schicke einen Sub-Agent mit einem frischen Kontextfenster los, um sie zu finden; frage den Nutzer nicht nach etwas, das du selbst nachschlagen kannst. Blockiere nicht darauf: Ein laufender Ermittlungsprozess ist eine ungelöste Voraussetzung, also warte nur die Fragen ab, die auf ihn folgen; stelle jetzt die restlichen Frontier-Fragen. Die **Entscheidungen** gehören dem Nutzer: stell sie ihm gegenüber und warte.

Die Session ist beendet, wenn die Frontier leer ist: jeder Zweig des Design-Baums wurde besucht, nichts blieb stillschweigend angenommen. Handle nicht darauf, bis der Nutzer bestätigt hat, dass ein gemeinsames Verständnis erreicht wurde.

## Spezifikation als gemeinsames Protokoll (project-<name>/specs/)

Für diesen Workshop wird jede Grill-Runde als gemeinsame Entscheidungsdokumentation im Repository festgehalten, damit später nachvollziehbar ist, **warum** sich das Projekt so entwickelt hat. Das ist fester Bestandteil des Skills — nicht optional.

### Konvention

- Wird ein **Plan** aus `projektbeschreibung/` gehärtet (erste Grill-Runde dieses Projekts), zuerst den Projektordner **`project-<name>/`** am Repository-Root anlegen (Name aus dem Plan ableiten, kurz & kebab-case — siehe `CLAUDE.md` → Projektordner). Alle Specs liegen danach in `project-<name>/specs/`.
- Dateinamen: `spec1.md`, `spec2.md`, `spec3.md`, ... (steigende Nummern, niemals überschreiben, niemals löschen).
- Nach jeder abgeschlossenen Runde (Fragen gestellt + Antworten erhalten) wird die entsprechende `specN.md` geschrieben bzw. ergänzt.

### Aufbau einer Spec-Datei

Jede Spec-Datei enthält mindestens diese Abschnitte:

1. **Meta** – Nummer, Erstellt (Datum), Status (z. B. „Fragen gestellt", „Antworten eingearbeitet", „Abgeschlossen"), Quelle (Referenz: der Plan aus `projektbeschreibung/` bei Runde 1, sonst die vorige `specN.md`).
2. **Ausgangslage** – Kurze Beschreibung, worauf die Runde aufbaut (bei Runde 1: der rohe Plan; danach: die vorige Spec-Runde).
3. **Design-Tree dieser Runde** – Die gestellten Fragen Q1..Qn, jeweils mit:
   - Frage
   - Empfohlene Antwort des Agents
   - Antwort des Nutzers (wird nach der Runde ergänzt)
4. **Beschlüsse** – Was wurde in dieser Runde verbindlich entschieden? (Leer, solange noch keine Antworten vorliegen.)
5. **Frontier / Nächste Runde** – Welche Entscheidungen hängen von den Antworten ab? Welche Fragen kommen als Nächstes?
6. **Änderungsprotokoll** – Liste aller Specs mit Nummer, Inhalt und Status.

Der Agent schickt eine Runde raus (Fragen + Empfehlungen), wartet auf die Antworten des Nutzers, und schreibt dann die Spec mit den Antworten ergänzt. Die Session ist done, wenn der Frontier leer ist. Dann liegt das gemeinsame Verständnis in den `project-<name>/specs/` Dateien vor und kann als Basis für die Umsetzung mit `/implement-spec` dienen.
