# 🎆 Agentic Engineering – Workshop (Developer Akademie)

Ein vorbereitetes Repository für den **AI Agentic Engineering Workshop** der Developer Akademie.

Der Fokus liegt nicht darauf, Code zu schreiben – sondern darauf, wie man **KI-Agenten (Claude Code) orchestriert**, damit sie ein selbst geplantes, selbst beschriebenes Projekt **autonom bauen** und dabei **selbst prüfen**.

---

## 📖 Überblick

Das Repo liefert alles, was du für den Workshop brauchst:

1. **Zwei vorbereitete Projekt-Specs** (`projektbeschreibung/`) mit vollständigem Epic-Zuschnitt.
2. **Ein Skill** (`.claude/skills/grilling/`) – die Arbeitsbasis für die harte Prüfung der Specs.
3. **OpenRouter-Konfiguration** (`.claude/settings.json`) für kostenloses KI-Testing.
4. **Ein Backend-Platzhalter** (`backend/db.json`) für `json-server`.

Die Slides dazu: [`projektbeschreibung/agentic_workshop_slides.html`](projektbeschreibung/agentic_workshop_slides.html)

---

## 🧭 Der Workshop-Ablauf (Zielzustand)

Der Ablauf ist bewusst **steuerbar** aufgeteilt:

```
Spec in den Agenten → Grillen (interaktiv) → autonom bauen lassen → Epic-Review → nächstes Epic
```

### Phase 1 – Verstehen & Setup

- Du klonst das Repo.
- **OpenRouter-Key** anlegen (Free) und in die Claude-Code-Settings eintragen:
  ```json
  {
    "env": {
      "ANTHROPIC_BASE_URL": "https://openrouter.ai/api",
      "ANTHROPIC_AUTH_TOKEN": "sk-or-v1-DEIN-KEY"
    }
  }
  ```
- In Claude Code starten (`claude`) – der Agent kennt danach das Modell via OpenRouter.

### Phase 2 – Spec härten (`/grill-me`)

- Auswahl des Projekt-Specs (z. B. **Adventskalender-Quiz** oder **Sylvester-Feuerwerk**).
- Mit dem Agenten die offenen Punkte aus der Spec **härten**:
  - Sequenzielle Freischaltung? (Stufe/Türchen N erst nach N-1?)
  - Was passiert nach dem Finale?
  - Persistenz: `localStorage` vs. json-server?
  - Mini-Game-Typen? Accessibility?
- Antworten werden dokumentiert und **Spec an die Entscheidungen angepasst**.

### Phase 3 – Autonom bauen (Epic für Epic)

- Der Agent baut **Epic 1 → 2 → 3** usw. **autonom**.
- Nach jedem Epic: **Review** (der Agent / du) → ggf. Fixes → `/clear` → nächstes Epic.
- Maximal **2–3 Epics** pro Workshop-Projekt.

### Phase 4 – Finale

- Projekt läuft: `json-server` starten + Frontend öffnen.

---

## 📂 Projektstruktur

```
.agenticWorkshop/          # Repo-Root
├── .claude/
│   ├── settings.json       # OpenRouter-Env (Key = Platzhalter)
│   └── skills/
│       └── grilling/
│           └── SKILL.md    # Grill-Me: harte Speck-Interviews
├── backend/
│   └── db.json             # Fake-REST (json-server) – Platzhalter
├── projektbeschreibung/
│   ├── agentic_workshop_slides.html
│   ├── adventskalender-spec.md
│   └── sylvester-spec.md
└── specs/
    └── spec1.md            # Grill-Me-Protokoll (Adventskalender, Runde 1)
├── package.json            # json-server als Dev-Dep
└── README.md
```

> Hinweis: Der Agent liest `.claude/settings.json` automatisch – hier sind die **Leitplanken und Zugänge** hinterlegt.

---

## 📦 Voraussetzungen

- **Claude Code** (CLI) installiert.
- **Node.js** + **npm** (für `json-server`).
- **OpenRouter-Key** (kostenlos) – als `ANTHROPIC_AUTH_TOKEN` hinterlegt.
- Grundkenntnisse in Terminal & HTML/CSS/JS sind empfohlen, aber nicht zwingend.

---

## ⚡ Schnellstart (für dich)

```bash
git clone <REPO-URL>
cd agentic-engineering-workshop
claude
```

1. Im Claude-Code-Chat den Skill aufrufen: `/grill-me` – oder direkt die gewünschte Spec-Datei ansagen.
2. Offene Fragen der Grill-Runde beantworten.
3. Nach abgeschlossenem Grill: „Baue das Projekt jetzt Epic für Epic autonom."
4. Nach jedem fertigen Epic Review durchführen und ggf. Rückfragen stellen.

---

## 🗺️ Die zwei Projekte (Specs)

### 1. Adventskalender-Quiz 🎄

- **Idee:** 24 Türchen, erst nach Lösung öffnet sich das nächste.
- **Epic-Zuschnitt:** Quiz-Kern, Datums-Logik/Mini-Games/Finale, optional Backend-Accounts.

### 2. Sylvester-Feuerwerk-Batterie 🎆

- **Idee:** mehrstufige Feuerwerks-Batterie, Funken springen zur nächsten Lunte.
- **Epic-Zuschnitt:** Batterie/Quiz-Kern, Datums-Logik/Mini-Games/Finale, optional Backend-Accounts.

Beide Specs folgen demselben Muster:
**Was bauen?** → **Zielbild** → **Kern-Features (Must-have)** → **Datenmodell** → **Datums-Logik** → **Aufgaben-Typen** → **Akzeptanzkriterien** → **Accessibility** → **Stack** → **Epic-Zuschnitt**.

---

## 🧩 Skills im Überblick

| Skill | Einsatz |
|---|---|
| `grilling` (→ `/grill-me`) | Härtet die Spec durch gezielte Fragen (Design-Baum, Frontier-basiert). |
| `research` | Sammelt Fakten/Belege für offene Fragen. |
| `plan` | Erstellt Roadmap in kleinen Epics. |
| `implement-spec` | Setzt ein Epic end-to-end um (mit Skills). |
| `code-review` | Prüft den Diff auf Bugs/Komplexität. |
| `design` / `codebase-design` | UI-/Architektur-Denken. |
| `verify` | End-to-End-Verifikation. |
| `write-tests`, `debug`, `simplify`, `security-review` | Weitere Werkzeuge aus dem Baukasten. |

---

## 🧰 Stack (wahlweise von dir)

Alle Stacks der Weiterbildung sind erlaubt:

- **Empfohlen:** HTML/CSS/JS + `json-server` (`npx json-server backend/db.json`).
- **Auch möglich:** Vite + TypeScript, Angular, Python/Django.

---

## 📏 Nützliche Befehle

```bash
npx json-server backend/db.json     # Fake-API starten
claude                             # Agent starten
```
