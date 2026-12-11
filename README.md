# 🎆 Agentic Engineering – Workshop (Developer Akademie)

Ein vorbereitetes Repository für den **AI Agentic Engineering Workshop** der Developer Akademie.

Der Fokus liegt nicht darauf, Code zu schreiben – sondern darauf, wie man **KI-Agenten (Claude Code) orchestriert**, damit sie ein selbst geplantes, selbst beschriebenes Projekt **autonom bauen** und dabei **selbst prüfen**.

---

## 📖 Überblick

Das Repo liefert alles, was du für den Workshop brauchst:

1. **Vorbereitete Projekt-Pläne** (`projektbeschreibung/`) mit vollständigem Epic-Zuschnitt — das Ergebnis des `/plan`-Skills, den die Workshop-Leiter bereits vorab durchlaufen haben.
2. **Projekt-Skills** (`.claude/skills/`) für die gesamte Pipeline: `plan`, `grilling`, `implement-spec`, `design` (siehe „Skills im Überblick").
3. **`CLAUDE.md`** – die Leitplanken des Repos: Git-Workflow, Modell-Wahl, Changelog- & ADR-Pflicht, Zusammenarbeit.
4. **Claude-Code-Konfiguration:** `.claude/settings.json` (Sandbox, Netzwerk-Freigaben, Berechtigungen – für alle gleich) **plus** deine persönliche `.claude/settings.local.json` mit OpenRouter-Key und Modell (per `.gitignore` ignoriert, Vorlage: `.claude/settings.local.example.json`, siehe unten).
5. **Ein Backend-Platzhalter** (`backend/db.json`) für `json-server`.

Die Slides dazu: [`projektbeschreibung/agentic_workshop_slides.html`](projektbeschreibung/agentic_workshop_slides.html).

---

## 🧭 Der Workshop-Ablauf (Ist-Zustand)

Der **Plan-Schritt ist für dich schon erledigt** — die Workshop-Leiter haben aus einer groben Idee mit `/plan` (ggf. unterstützt durch den eingebauten `/deep-research`-Skill) die Projekt-Pläne in `projektbeschreibung/` erzeugt. Du steigst direkt bei **Grillen** ein:

```
(bereits erledigt: /plan)  →  /grilling (härten)  →  /implement-spec (Epic für Epic, autonom)  →  Epic-Review  →  nächstes Epic
```

### Phase 1 – Verstehen & Setup

- Du klonst das Repo.
- `npm install` ausführen (installiert `json-server`).
- **OpenRouter-Key** anlegen (Free).
- `.claude/settings.local.example.json` nach `.claude/settings.local.json` kopieren und dort deinen Key eintragen (siehe Abschnitt „Lokale Settings"). Die Datei wird per `.gitignore` ignoriert und nicht ins Repo committed.
- In Claude Code starten (`claude`) – der Agent kennt danach das Modell via OpenRouter und liest automatisch `CLAUDE.md`.

### Phase 2 – Spec härten (`/grilling`)

- Auswahl des Projekt-Plans (z. B. **Adventskalender-Quiz** oder **Sylvester-Feuerwerk**) aus `projektbeschreibung/`.
- Mit dem Agenten die offenen Punkte aus der Spec **härten** (Design-Baum, Runde für Runde):
  - Sequenzielle Freischaltung? (Stufe/Türchen N erst nach N-1?)
  - Was passiert nach dem Finale?
  - Persistenz: `localStorage` vs. json-server?
  - Mini-Game-Typen? Accessibility?
- Bei der ersten Grill-Runde eines Projekts legt der Agent dafür einen eigenen Ordner auf Root-Ebene an: `project-<name>/` (siehe `CLAUDE.md` → Projektordner).
- Antworten werden dokumentiert: das Protokoll landet in `project-<name>/specs/specN.md` — die gehärtete Spec ist die Arbeitsgrundlage für die Umsetzung.
- **Jetzt ist der letzte Punkt, an dem offene Fragen geklärt werden** — sobald die Umsetzung startet, entscheidet der Agent eigenständig weiter (siehe `CLAUDE.md` → Zusammenarbeit).

### Phase 3 – Autonom bauen (`/implement-spec`, Epic für Epic)

- Der Agent baut **Epic 1 → 2 → 3** usw. **autonom**, pro Epic auf einem eigenen Branch (nie auf `main`, siehe `CLAUDE.md` → Git-Workflow).
- Der gesamte Code entsteht **innerhalb** von `project-<name>/` — nicht im Repo-Root verstreut.
- Während der Umsetzung wird **nicht** nachgefragt: Unsicherheiten werden im Sinne von „sicher, skalierbar, wartbar vor schnell" entschieden; große/folgenreiche Entscheidungen bekommen einen **ADR** in `project-<name>/docs/adr/`.
- Vor Abschluss eines Epics: ein Durchgang mit dem `design`-Skill (UI-Politur), danach `/code-review` auf den Diff, danach ein Eintrag in `project-<name>/CHANGELOG.md`.
- Nach jedem Epic: **Review** (der Agent / du) → ggf. Fixes → `/clear` → nächstes Epic. **Workshop-Ausnahme:** Damit der Ablauf glatt durchläuft, darf der Agent nach jedem reviewten Epic selbstständig nach `main` mergen (siehe `CLAUDE.md` → Git-Workflow) — außerhalb des Workshops gilt weiterhin: nur mergen, wenn explizit angefragt.
- Maximal **2–3 Epics** pro Workshop-Projekt.

### Phase 4 – Finale

- Projekt läuft: `json-server` starten + Frontend öffnen.

---

## 📂 Projektstruktur

```
.agenticWorkshop/              # Repo-Root
├── CLAUDE.md                   # Leitplanken: Git-Workflow, Modell-Wahl, Projektordner, Changelog, ADR, Zusammenarbeit
├── .claude/
│   ├── settings.json            # Sandbox, Netzwerk-Freigaben, Berechtigungen (für alle gleich)
│   ├── settings.local.example.json # Vorlage für deine lokalen Settings (OpenRouter-Key, Modell)
│   ├── settings.local.json      # ⚠️ Selbst anlegen (Kopie der Vorlage)! Wird ignoriert – siehe Abschnitt „Lokale Settings"
│   └── skills/
│       ├── plan/SKILL.md         # Idee → vollständiger Projekt-Plan (schon von den Workshop-Leitern genutzt)
│       ├── grilling/SKILL.md     # Plan härten: Design-Baum, Frontier-Fragen → Spec
│       ├── plan-custom-epic/SKILL.md # Eigenes/offenes Epic: Kenntnisstand & Ressourcen klären, Optionen vorstellen
│       ├── implement-spec/SKILL.md  # Gehärtete Spec Epic für Epic umsetzen
│       └── design/SKILL.md       # UI/UX-Politur-Durchgang je Epic
├── backend/
│   └── db.json                  # Fake-REST (json-server) – Platzhalter
├── projektbeschreibung/
│   ├── agentic_workshop_slides.html     # Slides zum Workshop
│   ├── adventskalender-plan.md          # von /plan erzeugt, zum Härten bereit
│   ├── sylvester-plan.md                # von /plan erzeugt, zum Härten bereit
│   └── tres-plan.md                     # von /plan erzeugt, zum Härten bereit
├── project-<name>/              # entsteht beim Härten (/grilling) — ein Ordner pro Projekt
│   ├── specs/
│   │   └── spec1.md              # Grill-Protokoll
│   ├── docs/adr/                 # Architecture Decision Records aus /implement-spec
│   ├── CHANGELOG.md              # kurze, nutzerorientierte Einträge je Epic
│   └── ...                       # der eigentliche Code dieses Projekts
├── package.json                 # json-server als Dev-Dep
└── README.md
```

> Hinweis: Claude Code liest `CLAUDE.md`, `.claude/settings.json` und `.claude/settings.local.json` automatisch – `CLAUDE.md` enthält die **Leitplanken**, `settings.json` die **Sandbox und Berechtigungen**, `settings.local.json` deinen **persönlichen Zugang**.

---

## ⚙️ Lokale Settings (`.claude/settings.local.json`)

> **Wichtig:** Die Datei `.claude/settings.local.json` wird **standardmäßig per `.gitignore` ignoriert** – sie liegt **nicht** im Repository.  
> Du musst sie **selbst anlegen**, um deine persönlichen Keys/Umgebungsvariablen (z. B. OpenRouter-Token) zu hinterlegen, ohne sie ins Git zu committen.

**So gehst du vor:**

1. Die Vorlage kopieren:
   ```bash
   # macOS / Linux / WSL / Git Bash
   cp .claude/settings.local.example.json .claude/settings.local.json
   ```
   ```powershell
   # Windows PowerShell
   Copy-Item .claude\settings.local.example.json .claude\settings.local.json
   ```
   ```bat
   :: Windows Eingabeaufforderung (cmd)
   copy .claude\settings.local.example.json .claude\settings.local.json
   ```
2. In `.claude/settings.local.json` den Platzhalter `<DEIN_API_KEY_HIER_EINFÜGEN>` durch deinen **eigenen OpenRouter-Key** (`sk-or-v1-…`) ersetzen. Modell und Base-URL sind bereits eingetragen.
- Die Datei wird **nicht** versioniert – dein Key bleibt lokal.
- Beim Start von `claude` wird sie automatisch mit geladen (ihre Werte ergänzen bzw. überschreiben `.claude/settings.json`).

---

## 📦 Voraussetzungen

- **Claude Code** (CLI) installiert.
- **Node.js** + **npm** (für `json-server`).
- **OpenRouter-Key** (kostenlos) – als `ANTHROPIC_AUTH_TOKEN` hinterlegt.
- Grundkenntnisse in Terminal & HTML/CSS/JS sind empfohlen, aber nicht zwingend.

### 💻 Betriebssystem & Sandbox

Claude Code läuft in diesem Repo mit aktivierter **Sandbox** (Befehle des Agenten dürfen nur im Projektordner schreiben und nur freigegebene Domains erreichen).

| System | Hinweis |
|---|---|
| **macOS** | Sandbox funktioniert ohne weitere Installation. |
| **Linux** | Vorher `bubblewrap` und `socat` installieren, z. B. `sudo apt install bubblewrap socat` (Debian/Ubuntu) bzw. `sudo dnf install bubblewrap socat` (Fedora). |
| **Windows mit WSL2** (empfohlen) | Repo **innerhalb von WSL** klonen und Claude Code dort starten. Wie unter Linux vorher `bubblewrap` und `socat` installieren. |
| **Windows nativ** | **Git for Windows** (Git Bash) muss installiert sein. Die Sandbox steht hier nicht zur Verfügung: Claude Code läuft ohne Sandbox und fragt Befehle einzeln zur Bestätigung ab. Das funktioniert, ist aber etwas langsamer im Ablauf. |

> ⚠️ **Wichtig für Linux/WSL:** Fehlen `bubblewrap` oder `socat`, startet Claude Code trotzdem – aber **ohne Sandbox** und ohne deutliche Warnung. Bitte die Pakete also **vor** dem Workshop installieren. Mit `/sandbox` kannst du in Claude Code prüfen, ob die Sandbox aktiv ist.

### 🐍 Optional: Python-Backend

Für ein freiwilliges Python-Backend (z. B. Django) sind PyPI, python.org, djangoproject.com, Read the Docs und uv (astral.sh) in der Sandbox bereits freigegeben. `pip install` und `uv add` fragen vor der Ausführung nach.

---

## ⚡ Schnellstart (für dich)

```bash
git clone https://github.com/Developer-Akademie-Frontendkurs/agentic-engineering-webinar.git
cd agentic-engineering-webinar
npm install
cp .claude/settings.local.example.json .claude/settings.local.json   # danach Key eintragen (Windows: siehe „Lokale Settings")
claude
```

1. Im Claude-Code-Chat den Skill aufrufen: `/grilling` – dabei die gewünschte Plan-Datei aus `projektbeschreibung/` ansagen (der Plan-Schritt ist bereits erledigt, siehe oben; `/grilling` härtet den Plan zur Spec).
2. Offene Fragen der Grill-Runde beantworten, bis die Frontier leer ist.
3. Nach abgeschlossenem Grill: „Setze die gehärtete Spec jetzt Epic für Epic um" (`/implement-spec`) — ab hier entscheidet der Agent eigenständig, keine Rückfragen mehr mittendrin.
4. Nach jedem fertigen Epic Review durchführen, `project-<name>/CHANGELOG.md` und ggf. `project-<name>/docs/adr/` gegenlesen, dann erst das nächste Epic freigeben.

---

## 🎛️ Effort-Level niedrig halten (wichtig für den Workshop)

Da der Zugriff auf starke KI-Modelle im Workshop begrenzt ist, setze den **Effort-Level auf „low"**, bevor du mit dem autonomen Bauen beginnst:

```
/effort low
```

Das spart Token und Rechenleistung – für den Workshop ist das völlig ausreichend und sichert dir den Zugang.

> **Faustregel:** Normalerweise plant man mit dem stärksten Modell und baut mit einem normalen Modell. Hier im Workshop bleibt alles auf „low", damit das Kontingent reicht.

---

## 🗺️ Die Projekte (Pläne)

### 1. Adventskalender-Quiz 🎄

- **Idee:** 24 Türchen, erst nach Lösung öffnet sich das nächste.
- **Epic-Zuschnitt:** Quiz-Kern, Datums-Logik/Mini-Games/Finale, optional Backend-Accounts.

### 2. Sylvester-Feuerwerk-Batterie 🎆

- **Idee:** mehrstufige Feuerwerks-Batterie, Funken springen zur nächsten Lunte.
- **Epic-Zuschnitt:** Batterie/Quiz-Kern, Datums-Logik/Mini-Games/Finale, optional Backend-Accounts.

### 3. Tres 🃏

- **Idee:** Klassisches Kartenfarben-Duell — Spieler:in tritt gegen 1–3 Bots an und legt passende Farbe/Zahl/Symbol ab; Sonderkarten (Skip, Reverse, Draw Two, Wild) drehen die Runde. Nicht jahreszeitlich gebunden, zeitlos spielbar.
- **Epic-Zuschnitt:** Spiel-/Regel-Kern, Bot-Gegner/Sonderkarten/Rundenende, optional Multiplayer-Erweiterung.

Die Pläne folgen demselben Muster:
**Was bauen?** → **Zielbild** → **Kern-Features (Must-have)** → **Datenmodell** → **Datums-Logik** → **Aufgaben-Typen** → **Akzeptanzkriterien** → **Accessibility** → **Stack** → **Epic-Zuschnitt**.

---

## 🧩 Skills im Überblick

Projekteigene Skills (`.claude/skills/`) — bilden zusammen die Pipeline dieses Repos:

| Skill | Einsatz |
|---|---|
| `plan` | Idee → vollständiger Projekt-Plan mit Epic-Zuschnitt. Schon durch die Workshop-Leiter für `projektbeschreibung/` genutzt — für dich nur relevant bei einem komplett neuen Projekt. |
| `grilling` | Härtet einen vorliegenden Plan durch gezielte Fragen (Design-Baum, Frontier-basiert) zur Spec → legt dafür `project-<name>/` an und schreibt `project-<name>/specs/specN.md`. **Hier steigst du ein.** |
| `plan-custom-epic` | Einstieg für **eigene Features/Epics, die der Plan nicht vorgibt** (z. B. das offene Epic 3): klärt zuerst Zielbild, Stack, Kenntnisstand und Ressourcen, stellt passende Umsetzungsoptionen vor und übergibt dann an `/grilling`. |
| `implement-spec` | Setzt eine gehärtete Spec Epic für Epic um: Branch, autonome Entscheidungen + ADRs, Design-Politur, Code-Review, Changelog. |
| `design` | UI/UX-Politur-Durchgang je Epic (Typografie, Spacing, Farbe, Zustände, Accessibility). |

Eingebaute, globale Skills (gehören zu Claude Code, nicht projektspezifisch angelegt):

| Skill | Einsatz |
|---|---|
| `deep-research` | Tiefere Web-Recherche mit mehreren Quellen & Belegen für offene Fakten-Fragen (z. B. während `/plan`). |
| `code-review` | Prüft den Diff auf Bugs & unnötige Komplexität (Teil von `/implement-spec`). |
| `verify` | End-to-End-Verifikation einer Änderung. |
| `simplify`, `security-review` | Weitere Werkzeuge aus dem Baukasten. |

---

## 🧰 Stack (wahlweise von dir)

Alle Stacks der Weiterbildung sind erlaubt:

- **Empfohlen:** HTML/CSS/JS + `json-server` (`npm run backend`).
- **Auch möglich:** Vite + TypeScript, Angular, Python/Django.

---

## 📏 Nützliche Befehle

```bash
npm run backend                    # Fake-API starten (json-server auf http://localhost:3000)
claude                             # Agent starten
```

---

## ❓ FAQ

**Was ist, wenn ich die Codex CLI anstatt der Claude Code CLI nutze?**
Die Skills (`.claude/skills/`) sowie `/grilling`, `/implement-spec` & Co. sind Claude-Code-spezifisch und funktionieren mit der Codex CLI nicht direkt. `CLAUDE.md` wird von Codex nicht automatisch gelesen – du müsstest die Leitplanken manuell einfügen oder auf eine entsprechende `AGENTS.md`/Codex-Konfiguration übertragen. Für den Workshop wird daher **Claude Code** empfohlen.

**Kann ich ein anderes Modell/einen anderen Provider als OpenRouter nutzen?**
Ja, grundsätzlich funktioniert jeder Anthropic-kompatible Endpunkt – trage einfach die passende `ANTHROPIC_BASE_URL` und `ANTHROPIC_AUTH_TOKEN` in deiner `.claude/settings.local.json` ein. Für den Workshop ist OpenRouter (kostenlos) vorgesehen.

**Mein OpenRouter-Key funktioniert nicht / ich bekomme Auth-Fehler.**
Prüfe, ob der Key in `.claude/settings.local.json` (nicht `settings.json`!) liegt und ob `ANTHROPIC_BASE_URL` korrekt gesetzt ist. Starte `claude` danach neu, damit die Settings neu geladen werden.

**Kann ich mehrere Projekte parallel bearbeiten?**
Ja, jedes gehärtete Projekt bekommt einen eigenen `project-<name>/`-Ordner (siehe `CLAUDE.md` → Projektordner). Dateien zwischen Projektordnern solltest du aber nicht teilen oder vermischen. Achte auf das Limit des Anbieters.

**Darf der Agent von sich aus nach `main` mergen?**
Normalerweise nein, nur wenn das explizit Teil der Aufgabe ist (siehe `CLAUDE.md` → Git-Workflow). **Im Workshop gilt eine bewusste Ausnahme:** Damit der Ablauf glatt durchläuft, darf der Agent hier nach jedem abgeschlossenen und reviewten Epic selbstständig nach `main` mergen, auch ohne es jedes Mal explizit anzufragen. Diese Lockerung gilt **nur für den Workshop** — außerhalb davon bleibt die Arbeit standardmäßig auf dem Epic-Branch.
