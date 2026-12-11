# Windows: WSL2 und Claude-Code-Sandbox einrichten

>[!WARNING]Du benötigst keine Sandbox für den Workshop
> Wenn du dich an unsere Vorgaben hältst und keine anderen Skills oder der Gleichen verwendest benötigst du keine Sandbox.
>
> Grundsätzlich wollen wir nur auf Sicherheitsaspekte aufmerksam machen. Bitte beachte, dass wir dir bei einer Einrichtung von WSL wärend des Workshops leider nicht helfen können.

Diese Anleitung richtet deinen Windows-Rechner so ein, dass du im Workshop **Claude Code mit aktiver Sandbox** nutzen kannst. Du brauchst dafür keine Linux-Vorkenntnisse – arbeite die Schritte einfach der Reihe nach ab.

**Zeitbedarf:** ca. 30–45 Minuten (inkl. Neustart und Downloads)

> [!NOTE]Anmerkung
> Du kannst auch ohne die Sandbox an dem Workshop teilnehmen, und das empfehlen wir sogar, wenn du einen Windows Rechner nutzt. Wir machen im Workshop nichts, was deinen Rechner gefärden könnte.
>
> Wir haben diesen Part nur der Vollständigkeit halber mit in den Workshop aufgenommen.

---

## Worum geht es?

- **WSL2** („Windows-Subsystem für Linux") ist ein kleines Linux (Ubuntu), das direkt in Windows läuft. Du öffnest es wie ein normales Programm.
- Die **Sandbox** von Claude Code sorgt dafür, dass der KI-Agent nur in deinem Projektordner arbeiten und nur freigegebene Webseiten erreichen kann. Sie funktioniert **nur unter macOS, Linux und WSL2** – nicht unter „normalem" Windows.
- Deshalb installieren wir alles, was du für den Workshop brauchst, **innerhalb von WSL2**.

### So liest du diese Anleitung

Es gibt zwei Arten von Fenstern, in die du Befehle eintippst. Über jedem Codeblock steht, welches du brauchst:

| Fenster | Woran erkennst du es? |
|---|---|
| **PowerShell (Windows)** | Die Zeile beginnt mit `PS C:\...>` |
| **Ubuntu (WSL)** | Die Zeile sieht so aus: `deinname@PC-NAME:~$` |

Befehle kannst du kopieren und mit **Rechtsklick** (oder `Strg` + `Shift` + `V`) ins Fenster einfügen. Danach mit `Enter` bestätigen.

---

## Schritt 1: Voraussetzungen prüfen

Du brauchst:

- **Windows 11** oder **Windows 10 ab Version 2004** (Build 19041 oder höher)
- **Administratorrechte** auf dem Rechner
- ca. **5 GB freien Speicherplatz**

So prüfst du deine Windows-Version: `Windows-Taste` + `R` drücken, `winver` eintippen, `Enter`.

---

## Schritt 2: WSL2 installieren

1. Klicke auf **Start**, tippe `PowerShell` ein.
2. Klicke mit der **rechten Maustaste** auf „Windows PowerShell" → **„Als Administrator ausführen"**.
3. Bestätige die Sicherheitsabfrage mit **„Ja"**.

**PowerShell (als Administrator):**

```powershell
wsl --install
```

Dieser eine Befehl installiert WSL2 **und** Ubuntu. Das dauert einige Minuten.

4. **Starte den Rechner neu**, wenn du dazu aufgefordert wirst.

> [!CAUTION] **Fehlermeldung mit „Virtualisierung" oder Code `0x80370102`?**
> Dann ist die Virtualisierung im BIOS/UEFI ausgeschaltet. Siehe Abschnitt [Probleme lösen](#probleme-lösen).

---

## Schritt 3: Ubuntu einrichten

Nach dem Neustart öffnet sich automatisch ein Ubuntu-Fenster (falls nicht: **Start** → `Ubuntu` eintippen → öffnen).

Du wirst nach einem **Benutzernamen** und einem **Passwort** gefragt:

- **Benutzername:** nur Kleinbuchstaben, keine Leerzeichen, keine Umlaute (z. B. `max`)
- **Passwort:** frei wählbar

> 🔒 **Wichtig:** Beim Eintippen des Passworts **siehst du nichts** – keine Punkte, keine Sternchen. Das ist normal! Einfach blind tippen und mit `Enter` bestätigen.
>
> **Merke dir das Passwort gut.** Du brauchst es gleich bei jedem Befehl, der mit `sudo` beginnt.

Wenn du danach eine Zeile wie diese siehst, ist Ubuntu bereit:

```text
max@MEIN-PC:~$
```

---

## Schritt 4: Prüfen, dass wirklich WSL **2** läuft

Die Sandbox funktioniert **nicht** mit WSL1. Öffne eine **normale PowerShell** (diesmal ohne Administrator):

**PowerShell:**

```powershell
wsl -l -v
```

Die Ausgabe sollte so aussehen – wichtig ist die **2** in der Spalte `VERSION`:

```text
  NAME      STATE           VERSION
* Ubuntu    Running         2
```

**Steht dort eine 1?** Dann stelle auf Version 2 um:

**PowerShell:**

```powershell
wsl --set-version Ubuntu 2
wsl --set-default-version 2
```

---

## Schritt 5: Ubuntu aktualisieren

Ab jetzt arbeitest du **im Ubuntu-Fenster**.

**Ubuntu (WSL):**

```bash
sudo apt update && sudo apt upgrade -y
```

Du wirst nach deinem Passwort aus Schritt 3 gefragt (unsichtbar tippen, `Enter`). Das kann ein paar Minuten dauern.

---

## Schritt 6: Sandbox-Pakete und Werkzeuge installieren

Die Sandbox braucht die beiden Programme **bubblewrap** und **socat**. Außerdem installieren wir Git und curl.

**Ubuntu (WSL):**

```bash
sudo apt install -y bubblewrap socat git curl
```

Kurzer Test, ob alles da ist:

**Ubuntu (WSL):**

```bash
bwrap --version && socat -V | head -n 2 && git --version
```

Wenn drei Versionsnummern erscheinen und keine Fehlermeldung, ist alles in Ordnung.

> [!TIP] **Dieser Schritt ist der wichtigste!**
> Fehlen bubblewrap oder socat, startet Claude Code trotzdem – aber **ohne Sandbox** und ohne deutliche Warnung.

---

## Schritt 7: Node.js installieren

Node.js brauchst du für `npm` und das Workshop-Backend (`json-server`). Wir installieren es über **nvm** (Node Version Manager) – das ist der einfachste Weg ohne Rechte-Probleme.

**Ubuntu (WSL):**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

Damit nvm sofort verfügbar ist, lade die Einstellungen neu:

**Ubuntu (WSL):**

```bash
source ~/.bashrc
```

Jetzt die aktuelle LTS-Version (Langzeit-Support) von Node.js installieren:

**Ubuntu (WSL):**

```bash
nvm install --lts
```

Prüfen:

**Ubuntu (WSL):**

```bash
node --version
npm --version
```

Beide Befehle sollten eine Versionsnummer ausgeben (z. B. `v24.x.x` und `11.x.x`).

---

## Schritt 8: Claude Code installieren

> [!CAUTION] Installiere Claude Code **im Ubuntu-Fenster**, nicht in der PowerShell. Nur dann läuft es mit Sandbox.

**Ubuntu (WSL):**

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Der Installer zeigt während des Downloads keinen Fortschritt an – einfach warten.

Danach die Einstellungen neu laden und prüfen:

**Ubuntu (WSL):**

```bash
source ~/.bashrc
claude --version
```

Es sollte eine Versionsnummer erscheinen, z. B. `2.x.x (Claude Code)`.

**Meldung `claude: command not found`?** Dann fehlt der Programmordner im Suchpfad. So behebst du das:

**Ubuntu (WSL):**

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
claude --version
```

---

## Schritt 9: Git einrichten

Git muss wissen, wer du bist (wird in deinen Commits gespeichert). Ersetze Name und E-Mail durch deine eigenen Daten:

**Ubuntu (WSL):**

```bash
git config --global user.name "Max Mustermann"
git config --global user.email "max@example.com"
```

---

## Schritt 10: Workshop-Repo klonen

> [!NOTE] Lege das Repo **im Linux-Bereich** ab (dein Ubuntu-Home `~`), **nicht** unter `C:\` bzw. `/mnt/c/...`.
> Dort ist es deutlich schneller, und die Sandbox funktioniert zuverlässig.

**Ubuntu (WSL):**

```bash
mkdir -p ~/projekte
cd ~/projekte
git clone https://github.com/Developer-Akademie-Frontendkurs/agentic-engineering-webinar.git
cd agentic-engineering-webinar
npm install
```

---

## Schritt 11: Deinen OpenRouter-Key eintragen

Kopiere die Vorlage für deine persönlichen Einstellungen:

**Ubuntu (WSL)** – du musst dich im Ordner `agentic-engineering-webinar` befinden:

```bash
cp .claude/settings.local.example.json .claude/settings.local.json
```

Öffne die Datei im einfachen Texteditor **nano**:

**Ubuntu (WSL):**

```bash
nano .claude/settings.local.json
```

1. Gehe mit den **Pfeiltasten** zur Zeile mit `<DEIN_API_KEY_HIER_EINFÜGEN>`.
2. Lösche den Platzhalter (inklusive `<` und `>`) und füge deinen Key ein (`sk-or-v1-...`). Die Anführungszeichen bleiben stehen.
3. Speichern: `Strg` + `O`, dann `Enter`.
4. Beenden: `Strg` + `X`.

So sollte die Zeile danach aussehen:

```json
"ANTHROPIC_AUTH_TOKEN": "sk-or-v1-abc123...",
```

> [!IMPORTANT]Diese Datei wird **nicht** ins Git hochgeladen – dein Key bleibt auf deinem Rechner.

---

## Schritt 12: Claude Code starten und Sandbox prüfen

**Ubuntu (WSL)** – im Ordner `agentic-engineering-webinar`:

```bash
claude
```

Gib in Claude Code folgenden Befehl ein:

```text
/sandbox
```

Es öffnet sich ein Fenster mit den Reitern **Mode**, **Overrides** und **Config**.

| Was du siehst | Bedeutung |
|---|---|
| Reiter **Mode**, **Overrides**, **Config** | ✅ Die Sandbox ist aktiv. |
| **Nur** ein Reiter **Dependencies** | ❌ Die Sandbox kann nicht starten. Es fehlt etwas – meist bubblewrap oder socat. Zurück zu **Schritt 6**, danach Claude Code neu starten. |
| **Dependencies** **zusätzlich** zu den anderen Reitern | ✅ Die Sandbox läuft. Es fehlt nur eine optionale Komponente – für den Workshop unwichtig. |

Mit `Esc` schließt du das Fenster wieder. Claude Code beendest du mit `/exit` oder zweimal `Strg` + `C`.

### Optional: Sandbox testen

Bitte Claude in der Sitzung, diesen Befehl auszuführen:

```bash
touch ~/sandbox-probe
```

Bei aktiver Sandbox schlägt er mit `Read-only file system` fehl – genau so soll es sein: Claude darf außerhalb des Projektordners nichts anlegen.

---

## Alltag: Wie komme ich später wieder rein?

1. **Start** → `Ubuntu` eintippen → öffnen
2. In den Projektordner wechseln und Claude starten:

**Ubuntu (WSL):**

```bash
cd ~/projekte/agentic-engineering-webinar
claude
```

### Nützliche Befehle

| Was? | Befehl (im Ubuntu-Fenster) |
|---|---|
| Projektordner im Windows-Explorer öffnen | `explorer.exe .` |
| Projekt in VS Code öffnen (Erweiterung **„WSL"** von Microsoft nötig) | `code .` |
| Workshop-Backend starten | `npm run backend` |

Das Backend erreichst du anschließend ganz normal im Windows-Browser unter **http://localhost:3000**.

---

## Probleme lösen

### Fehler `0x80370102` oder Hinweis auf Virtualisierung

Die Virtualisierung ist im BIOS/UEFI deaktiviert.

1. Rechner neu starten und ins BIOS/UEFI wechseln (meist `F2`, `F10`, `Entf` oder `Esc` direkt beim Start – hängt vom Hersteller ab).
2. Die Option **„Intel VT-x"**, **„Intel Virtualization Technology"**, **„AMD-V"** oder **„SVM Mode"** aktivieren.
3. Speichern, neu starten, dann **Schritt 2** wiederholen.

Prüfen kannst du das vorher im **Task-Manager** → Reiter **Leistung** → **CPU** → Eintrag **„Virtualisierung: Aktiviert"**.

### `wsl --install` zeigt nur einen Hilfetext an

WSL ist schon teilweise installiert. Dann Ubuntu direkt installieren:

**PowerShell (als Administrator):**

```powershell
wsl --install -d Ubuntu
```

### `/sandbox` zeigt nur den Reiter „Dependencies"

bubblewrap oder socat fehlen. Installiere sie (Schritt 6), **beende Claude Code** und starte es neu.

**Ubuntu (WSL):**

```bash
sudo apt install -y bubblewrap socat
```

### Fehlermeldung „Sandboxing needs WSL2" oder „Sandboxing requires WSL2"

Dein Ubuntu läuft noch mit WSL1 → siehe **Schritt 4**.

### `npm: command not found` oder `node: command not found`

Das Ubuntu-Fenster schließen, neu öffnen und erneut prüfen. Hilft das nicht, **Schritt 7** wiederholen.

### Ich habe mein Ubuntu-Passwort vergessen

**PowerShell:**

```powershell
wsl -u root
```

Dann im erscheinenden Fenster (ersetze `max` durch deinen Benutzernamen):

```bash
passwd max
exit
```

### Alles ist sehr langsam

Liegt dein Projekt unter `/mnt/c/...`? Dann bitte nach **Schritt 10** neu im Linux-Bereich (`~/projekte`) klonen.

---

## Checkliste vor dem Workshop

- [ ] `wsl -l -v` zeigt **VERSION 2**
- [ ] `bwrap --version` und `socat -V` funktionieren
- [ ] `node --version` und `npm --version` zeigen eine Version
- [ ] `claude --version` zeigt eine Version
- [ ] Repo liegt unter `~/projekte/agentic-engineering-webinar`
- [ ] `npm install` wurde ausgeführt
- [ ] `.claude/settings.local.json` enthält deinen OpenRouter-Key
- [ ] `/sandbox` in Claude Code zeigt die Reiter **Mode / Overrides / Config**

**Alles abgehakt? Dann bist du startklar! 🎉**
