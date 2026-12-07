---
name: plan
description: Verwandle eine grob formulierte Projektidee in einen vollständigen Projekt-Plan mit Epic-Zuschnitt. Use when the user has a rough idea and wants a structured, build-ready plan before hardening (grilling) into a spec or implementation starts.
---

Dieser Skill ist der **erste Schritt** der Pipeline in diesem Repo: *Idee → Plan → (gehärtete) Spec → Umsetzung*. Er wird typischerweise **einmal pro Projekt** gebraucht, bevor überhaupt gegrillt oder gebaut wird.

> **Kontext in diesem Workshop-Repo:** Die Workshop-Leiter haben diesen Skill bereits genutzt und daraus die Projekt-Pläne (`*-plan.md`) in `projektbeschreibung/` erzeugt. Du startest deshalb hier **nicht** bei `/plan`, sondern direkt bei `/grilling` (siehe `.claude/skills/grilling/SKILL.md`), um einen der vorliegenden Pläne zu härten. `/plan` ist relevant, sobald du ein **komplett neues** Projekt von Null an aufsetzen willst.

## Prozess

1. **Idee aufnehmen.** Lies die grobe Idee des Nutzers (ein bis wenige Sätze reichen zum Start).
2. **Offene Fakten klären, bevor geplant wird.** Wenn die Idee Unbekanntes enthält (z. B. "wie funktioniert XY-API", "was ist ein gutes Datenmodell für Z"), nutze den eingebauten Recherche-Skill `/deep-research`, statt zu raten oder den Nutzer danach zu fragen. Recherche ist Aufgabe des Agents, nicht des Nutzers.
3. **Plan entwerfen.** Schreibe einen vollständigen Projekt-Plan nach dem in diesem Repo etablierten Muster (siehe `projektbeschreibung/*-plan.md` als Referenz):
   1. Idee in einem Satz
   2. Zielbild / Pitch
   3. Kern-Features (Must-have)
   4. Datenmodell
   5. Zeit-/Ablauf-Logik (falls relevant, z. B. Datums-Freischaltung)
   6. Aufgaben-/Interaktions-Typen
   7. Optionale Erweiterungen (z. B. Accounts/Backend)
   8. Akzeptanzkriterien (verifizierbar — Grundlage für `/verify`)
   9. Accessibility
   10. Stack-Optionen
   11. Epic-Zuschnitt (klein, unabhängig prüfbar — 2–3 Epics für einen Workshop-Zeitrahmen)
4. **Ablage.** Neue Projekt-Pläne kommen nach `projektbeschreibung/` (Dateiname: `<projektname>-plan.md`). Bestehende Pläne dort **nicht überschreiben** — ein neues Projekt bekommt eine neue Datei. Hier entsteht noch **kein** Projektordner — der kommt erst beim Härten mit `/grilling` (siehe dort und `CLAUDE.md` → Projektordner).
5. **Übergabe an `/grilling`.** Am Ende explizit sagen, dass der Plan jetzt bereit zum Härten ist — die eigentliche Klärung offener Design-Fragen passiert im `grilling`-Skill, nicht hier. `/plan` liefert die erste Fassung (den Plan), `/grilling` härtet ihn zur Spec und macht ihn wasserdicht.

## Wichtig

- Ein Plan ist ein **Entwurf**, kein gehärtetes Dokument — offene Fragen und Annahmen dürfen (müssen sogar) noch drinstehen, solange sie als solche erkennbar sind. Erst durch `/grilling` wird daraus eine gehärtete Spec.
- Keine Epics gröber als "in einer Workshop-Session baubar" zuschneiden — lieber mehr, kleinere Epics als wenige, große.
- Modell-Wahl für diese Phase: siehe `CLAUDE.md` → Planen läuft normalerweise mit dem stärksten verfügbaren Modell (Workshop-Ausnahme beachten).
