---
name: implement-spec
description: Setzt eine gehärtete Spec aus dem Projektordner Epic für Epic agentisch um — inklusive Branch-Workflow, Design-Politur, Code-Review und Changelog. Use when a spec has been hardened (via /grilling) and is ready to be built.
---

Dieser Skill ist der **dritte Schritt** der Pipeline in diesem Repo: _Idee → Plan (`/plan`) → gehärtete Spec (`/grilling`) → Umsetzung (hier)_. Wenn dieser Skill startet, gilt die Spec als **ausdiskutiert**: keine Rückfragen mehr an den Nutzer, der Agent arbeitet ab hier autonom bis zur nächsten Epic-Grenze (siehe `CLAUDE.md` → Zusammenarbeit).

## Voraussetzung

- Eine gehärtete Spec liegt in `project-<name>/specs/specN.md` vor (Ergebnis von `/grilling`), mit abgeschlossenem Design-Baum (Frontier leer, Beschlüsse dokumentiert).
- Falls keine gehärtete Spec existiert, sondern nur ein roher Projekt-Plan aus `projektbeschreibung/`: zuerst `/grilling` vorschlagen, nicht direkt bauen.
- Der ganze Code dieses Projekts entsteht **innerhalb** von `project-<name>/` — nicht im Repo-Root verstreut (siehe `CLAUDE.md` → Projektordner).

## Prozess

1. **Epic auswählen.** Immer nur **ein** Epic aus dem Epic-Zuschnitt der Spec gleichzeitig umsetzen — nie mehrere parallel.
2. **Branch erstellen.** Niemals auf `main` arbeiten (siehe `CLAUDE.md` → Git-Workflow). Branch-Name nach Muster `feature/epic-<n>-<kurzname>`.
3. **Autonom entscheiden statt fragen.** Während der Umsetzung:
   - Bei Unsicherheiten **nicht** stoppen und nachfragen — selbst entscheiden.
   - Faustregel: **sicher, skalierbar, wartbar vor schnell.** Im Zweifel die solidere Lösung wählen.
   - Bei großen/folgenreichen Entscheidungen (Architektur, Datenmodell, Library-Wahl, alles, das später schwer zu ändern ist): einen **ADR** unter `project-<name>/docs/adr/` anlegen (Format siehe `CLAUDE.md` → Architektur-Entscheidungen) und danach weiterbauen — nicht erfragen.
4. **Bauen.** Code landet in `project-<name>/`. Kleine, aussagekräftige Commits während der Umsetzung, nicht ein Riesen-Commit am Ende.
5. **Design-Politur einbauen.** Bevor ein Epic als fertig gilt: einen Durchgang mit dem `design`-Skill (`.claude/skills/design/SKILL.md`) machen, damit UI/UX nicht nur funktional, sondern auch stimmig aussieht.
6. **Verifizieren.** Die Akzeptanzkriterien aus der Spec gegen das Ergebnis prüfen (manuell starten/anschauen, nicht nur "sollte funktionieren").
7. **Code-Review.** Den eingebauten `/code-review`-Skill auf den Diff des Epics anwenden, bevor es als fertig gilt. Gefundene Probleme beheben.
8. **Changelog ergänzen.** Kurzen, nutzerorientierten Eintrag in `project-<name>/CHANGELOG.md` schreiben (siehe `CLAUDE.md` → Changelog) — was wurde hinzugefügt, keine Implementierungsdetails.
9. **Epic-Grenze = Stopp-Punkt.** Nach Abschluss eines Epics anhalten und dem Nutzer das Ergebnis zum Review vorlegen, bevor das nächste Epic startet. Das ist der einzige vorgesehene Unterbrechungspunkt — keine Rückfragen mitten im Epic.
10. **Merge.** Nur mergen, wenn das explizit Teil der Aufgabe war (z. B. "baue Epic 2 fertig und merge es"). Sonst bleibt die Arbeit auf dem Branch bis der Nutzer das Review abgeschlossen hat.

## Modell-Wahl

Für die Umsetzung gilt laut `CLAUDE.md` normalerweise ein **mittleres Modell** (nicht das stärkste, das ist für Planen reserviert) — außer in der Workshop-Ausnahme, dort durchgehend mittleres Modell + Effort „low".
