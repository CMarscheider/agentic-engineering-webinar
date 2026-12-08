# CLAUDE.md

Diese Datei gibt Claude Code (und anderen KI-Agenten) die Grundregeln für die Arbeit in diesem Repository vor. Sie ist bewusst allgemein gehalten und für jedes Projekt eine Basis — nicht nur für den Workshop-Modus (Workshop-spezifische Ausnahmen sind klar markiert).

## Projekt-Kontext

> Hier kurz beschreiben, worum es in diesem Projekt geht (Zielgruppe, Kernfunktion, Stack). Wird zu Beginn jedes neuen Projekts ausgefüllt.

## Git-Workflow

- **Niemals direkt auf `main` arbeiten.** Jede Aufgabe (Feature, Fix, Epic) bekommt einen eigenen Branch, z. B. `feature/epic-2-minigames` oder `fix/quiz-validation`.
- Vor dem Start einer neuen Aufgabe prüfen, ob der aktuelle Branch sauber ist (`git status`), und erst dann einen neuen Branch erstellen.
- **Mergen nach `main` darf der Agent durchführen, wenn es explizit Teil der Aufgabe ist** (z. B. „baue Epic 2 fertig und merge es"). Ohne diese Freigabe bleibt die Arbeit auf dem Branch.
- Kleine, aussagekräftige Commits statt eines großen Sammel-Commits am Ende — jeder Commit sollte für sich nachvollziehbar sein.
- Keine `--force`-Pushes, kein `--no-verify`, kein Überschreiben fremder/unklarer Änderungen ohne Rückfrage.
- **Keine Secrets committen.** API-Keys & persönliche Tokens gehören ausschließlich in `.claude/settings.local.json` (ignoriert durch `.gitignore`), niemals in `settings.json` oder sonstige versionierte Dateien.

**Workshop-Ausnahme:** Damit der Workshop-Ablauf ohne manuelles Dazwischen-Mergen durchläuft, **darf der Agent im Workshop-Modus nach jedem abgeschlossenen und reviewten Epic selbstständig nach `main` mergen** — auch ohne dass es explizit pro Epic angefragt wurde. Das ist eine bewusste, nur für den Workshop geltende Lockerung der obigen Regel (kein genereller Freifahrtschein, z. B. nicht für Force-Pushes oder Löschungen) und sollte außerhalb des Workshops **nicht** so gehandhabt werden.

## Modell-Wahl

Grundsatz (gilt für normale Projekte, **nicht** für den Workshop-Modus):

| Phase                                        | Modell                       |
| -------------------------------------------- | ---------------------------- |
| Planen (Architektur, Specs, Epic-Zuschnitt)  | stärkstes verfügbares Modell |
| Umsetzen (Code schreiben, Epics bauen)       | mittleres Modell             |
| Recherche (Fakten sammeln, einfache Lookups) | einfaches/günstiges Modell   |

**Workshop-Ausnahme:** Während des Workshops wird aus Kontingent-Gründen durchgehend ein **mittleres Modell mit Effort-Level „low"** verwendet (`/effort low`) — für Planen, Umsetzen und Recherche gleichermaßen. Das ist eine bewusste Einschränkung nur für den Workshop und sollte außerhalb davon **nicht** so gehandhabt werden.

## Projektordner

- Sobald ein Plan gehärtet wird (`/grilling`), bekommt das Projekt einen eigenen Ordner auf **Root-Ebene** des Repos: `project-<name>/` (z. B. `project-adventskalender/`). Name aus dem Plan ableiten, kurz & kebab-case.
- **Alles, was zu diesem Projekt gehört, lebt ab dann in diesem Ordner** — nicht verteilt über das Repo-Root:
  ```
  project-<name>/
  ├── specs/
  │   └── spec1.md, spec2.md, ...   # Grill-Protokolle (siehe unten)
  ├── docs/adr/
  │   └── NNNN-kurzer-titel.md      # Architektur-Entscheidungen (siehe unten)
  ├── CHANGELOG.md                  # Changelog dieses Projekts (siehe unten)
  └── ...                           # der eigentliche Code (src/, index.html, etc.)
  ```
- Der rohe Plan selbst bleibt in `projektbeschreibung/` (Herkunft, siehe `/plan`-Skill) — er wird **nicht** in den Projektordner verschoben, nur das Ergebnis des Härtens und alles danach.
- Mehrere Projekte können parallel im selben Repo existieren (`project-a/`, `project-b/`) — nie Dateien zwischen Projektordnern teilen oder vermischen.

## Changelog

- Jede abgeschlossene Arbeitseinheit (Feature, Fix, Epic-Abschnitt) bekommt einen kurzen Eintrag in `project-<name>/CHANGELOG.md`.
- Der Changelog-Eintrag ist **kurz und nutzerorientiert**: nur was hinzugefügt/geändert wurde, keine Implementierungsdetails. Ziel: der Nutzer sieht auf einen Blick, wo der Agent gerade steht.
- Format-Vorschlag:
  ```markdown
  ## [Datum]

  - Quiz-Logik für Türchen 1–12 hinzugefügt
  - Persistenz über localStorage ergänzt
  ```
- Der Changelog ersetzt **nicht** die Spec-/Epic-Dateien — diese bleiben die detaillierte, technische Quelle der Wahrheit (siehe unten) und werden weiterhin wie gewohnt gepflegt.

## Specs & Epics

- Gehärtete Specs/Grill-Protokolle leben in `project-<name>/specs/` (aufsteigend nummeriert, z. B. `spec1.md`, `spec2.md` — nie überschreiben oder löschen).
- Epics werden einzeln umgesetzt, nicht parallel. Nach jedem Epic: Review (Agent und/oder Nutzer) → ggf. Fixes → erst dann das nächste Epic starten.
- Vor dem Umsetzen eines größeren Vorhabens erst einen Plan erstellen und mit dem Nutzer abstimmen, statt direkt loszuimplementieren.
- **Eigene Features/Epics, die der Plan nicht vorgibt** (z. B. das offene Epic 3 oder eine persönliche Erweiterung): zuerst `/plan-custom-epic` — der Skill klärt Stack, Kenntnisstand und Ressourcen der Person und stellt passende Optionen vor, bevor `/grilling` und `/implement-spec` folgen. Nicht direkt mit der Planung oder Umsetzung beginnen.

## Definition of Done

Bevor eine Aufgabe als „fertig" gemeldet wird:

- Code läuft nachweislich (nicht nur „sollte funktionieren") — wo möglich kurz manuell oder per Test verifizieren.
- Vorhandene Tests/Linter laufen durch, falls im Projekt vorhanden.
- Changelog-Eintrag wurde ergänzt.
- Keine offensichtlichen TODOs/Platzhalter ohne Hinweis im Changelog oder an den Nutzer.

## Zusammenarbeit

- Bei Unklarheiten lieber kurz nachfragen statt zu raten — besonders vor größeren oder schwer rückgängig zu machenden Schritten (Merges, Löschungen, Force-Pushes). **Das gilt vor und während Planen/Härten (`/plan`, `/grilling`)** — bis dahin müssen offene Fragen geklärt sein.
- **Ausnahme: während `/implement-spec` läuft.** Sobald der Skill gestartet ist, gilt die Spec als ausdiskutiert — der Agent entscheidet eigenständig weiter und stoppt **nicht** für Rückfragen. Bei Unsicherheit gilt die Faustregel **sicher, skalierbar und wartbar vor schnell** — im Zweifel die solidere, aber etwas aufwändigere Lösung wählen statt die schnellste.
- **Große/folgenreiche Entscheidungen während der Umsetzung** (Architektur, Datenmodell-Änderung, Bibliotheks-/Pattern-Wahl, alles was später schwer zu ändern wäre) werden **nicht** erfragt, sondern als **ADR** dokumentiert (siehe unten) und danach umgesetzt.
- Keine Features/Abstraktionen bauen, die nicht angefragt wurden („YAGNI").
- Sprache im Code und in Commit-Messages: Englisch bevorzugt, sofern das Projekt nichts anderes vorgibt; Kommunikation mit dem Nutzer: Deutsch.

## Architektur-Entscheidungen (ADR)

- Jede große, folgenreiche Entscheidung während der Umsetzung (nicht jede Kleinigkeit) bekommt einen kurzen **ADR** (Architecture Decision Record) in `project-<name>/docs/adr/NNNN-kurzer-titel.md` (aufsteigend nummeriert, nie überschreiben).
- Minimalstruktur pro ADR:
  ```markdown
  # NNNN - <Titel der Entscheidung>

  ## Status
  Akzeptiert

  ## Kontext
  Welches Problem/welche Frage stand an? Welche Optionen gab es?

  ## Entscheidung
  Was wurde gewählt und warum (kurz)?

  ## Konsequenzen
  Was folgt daraus (positiv wie negativ), was wird dadurch schwerer/leichter?
  ```
- Ein ADR ersetzt **keine** Rückfrage an den Nutzer vor dem Start von `/implement-spec` — es ist das Werkzeug für Entscheidungen, die **während** der autonomen Umsetzung anfallen und dokumentiert statt erfragt werden.
