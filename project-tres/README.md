# tres – Kartenfarben-Duell

Ein schnelles Shedding-Kartenspiel im Browser: Du spielst allein gegen 1–3 Bots oder mit 1–3 Freund:innen über einen Raum-Code. Karten passen über Farbe, Zahl oder Symbol; Sonderkarten drehen die Runde, überspringen Gegner oder zwingen zum Nachziehen.

## Starten

```bash
cd project-tres
npm install
npm start
```

Danach im Browser öffnen: <http://localhost:4200>

### Mehrspieler lokal einrichten

Mehrspieler braucht ein Supabase-Projekt (kostenloser Plan genügt). Lege im Projektordner eine **gitignorierte** `.env.local` an:

```bash
SUPABASE_URL=https://<projekt>.supabase.co
SUPABASE_ANON_KEY=<publishable-key>
```

`npm start` erzeugt daraus automatisch die lokale Umgebungsdatei. Im Supabase-Dashboard muss unter **Authentication → Sign In / Providers** der Schalter **„Allow anonymous sign-ins“** aktiv sein. Die Datenbankstruktur liegt als Migration in `supabase/migrations/` und wird mit dem Supabase-MCP bzw. der Supabase-CLI eingespielt.

Ohne Zugangswerte startet die App nur im Einzelspielermodus; der Mehrspieler-Bildschirm erklärt dann, was fehlt.

### Tests und Produktions-Build

```bash
npm test -- --watch=false
npm run build
```

## Spielen

- **Allein:** Auf dem Startbildschirm 1, 2 oder 3 Bots wählen und „Spiel starten" drücken.
- **Mehrspieler:** „Mit Freund:innen spielen" wählen, Namen eintragen und einen Raum erstellen. Der Raum zeigt einen 6-stelligen Code; Gäste treten mit Code und Namen bei. Der Host sieht die Plätze, kann Bots hinzufügen oder Gäste entfernen und startet ab 2 Plätzen. Freie Plätze füllt der Host beim Start mit Bots.
- Eine Karte anklicken, die zur oberen Ablagekarte passt (Farbe, Zahl oder Symbol) oder eine Wild-Karte. Bei Wild wählst du die neue Farbe.
- „Karte ziehen" ist nur aktiv, wenn keine Karte passt. Passt die gezogene Karte, kannst du sie sofort legen oder den Zug beenden.
- Bei einer offenen Strafe (+2/+4) kannst du mit einer gleich hohen oder höheren Draw-Karte stapeln oder die Strafe aufnehmen — andere Karten sind dann gesperrt.
- Nach deiner vorletzten Karte erscheint der **„Tres!"-Button**: Du hast 3 Sekunden Zeit zu rufen, sonst ziehst du 2 Strafkarten. Bots rufen automatisch und werden mit einem „TRES!"-Abzeichen markiert. Im Mehrspieler hat jede Person ihr eigenes Fenster.
- „Regeln" öffnet jederzeit eine Kurzreferenz. Das Spiel läuft weiter, während das Fenster offen ist.
- Wer zuerst keine Karten mehr hat, gewinnt. Danach: „Neue Runde" mit denselben Plätzen oder zurück zum Startbildschirm.

Farben sind nie das einzige Merkmal: Jede Farbe hat zusätzlich ein eigenes Symbol (Rot ●, Gelb ★, Grün ▲, Blau ■), Wild-Karten tragen ein W.

Die Bots spielen mit einer einfachen Heuristik: Sonderkarten bevorzugt, sonst die Farbe, die sie am häufigsten auf der Hand haben; beim Stapeln nehmen sie die günstigere Draw-Karte. Sie sehen ausschließlich ihre eigene Hand und öffentliche Tischinformationen. Im Mehrspieler übernimmt dieselbe Heuristik auf Wunsch den Platz eines ausgefallenen Menschen.

### Mehrspieler im Alltag

- Jede Person erhält die eigene Hand über die Supabase-Sitzung; fremde Hände sind über Row Level Security verborgen.
- Der Host führt die Spielregeln aus und schreibt den Zustand. Fällt er 3 Sekunden lang aus, übernimmt automatisch ein verbleibender Spieler; der alte Host wird bei Rückkehr normaler Gast.
- Ein Reload führt über Code und gespeicherte Sitzung zurück in den Raum.
- Fehlt jemand am Zug, wartet das Spiel. Der Host kann den Platz über „Bot übernimmt für …" weiterspielen lassen und später zurückgeben.
- Beim Beenden des Raums werden die Daten gelöscht; verwaiste Räume bleiben liegen und müssen bei Bedarf manuell entfernt werden.

## Veröffentlichung

`.github/workflows/deploy-tres.yml` baut `project-tres` bei jedem Push auf `main` und veröffentlicht es über GitHub Pages unter `/agentic-engineering-webinar/`.

Einmalig nötig:

1. Unter **Settings → Pages → Source** „GitHub Actions" wählen.
2. Unter **Settings → Secrets and variables → Actions → Variables** `SUPABASE_URL` und `SUPABASE_ANON_KEY` anlegen.
3. Im Supabase-Projekt „Allow anonymous sign-ins" aktivieren.

## Aufbau

```
project-tres/
├── src/app/
│   ├── game/               # reine Spiellogik ohne DOM/Angular
│   │   ├── cards.ts        # Kartentypen, Deck, Mischen
│   │   ├── game.ts         # Zustand, Züge, Sonderkarten, Tres-Fenster
│   │   ├── bot.ts          # Bot-Sicht und einfache Zugwahl
│   │   └── tableView.ts    # zustandslose Ansicht für Host, Gast und Solo
│   ├── game-table/         # Spieltisch, Hand, Dialoge, Ergebnis
│   ├── playing-card/       # Darstellung einer Karte
│   ├── multiplayer/        # Lobby, Raum-Dienst, Supabase-Anbindung
│   ├── start-screen/       # Modus- und Bot-Auswahl
│   └── app.ts              # Bildschirmwechsel und Solo-Bot-Züge
├── supabase/migrations/    # Datenbankschema, RLS-Policies, RPC-Funktionen
├── scripts/                # Build-zeitliche Umgebungserzeugung
├── specs/                  # gehärtete Specs (Grill-Runden)
├── docs/adr/               # Architektur-Entscheidungen
└── CHANGELOG.md
```

Die Spiellogik ist unveränderlich (State rein → neuer State raus) und wird mit Vitest getestet. Die Angular-Komponenten enthalten keine Regel-Logik. Im Mehrspieler bleibt Supabase reiner Speicher und Transport; Regeln laufen weiterhin ausschließlich in `game.ts`.

## Stand

- **Epic 1 fertig:** Spielkern, alle Sonderkarten inkl. Stapeln, Ziehen/Nachmischen, Rundenende, Startbildschirm und Regel-Overlay.
- **Epic 2 fertig:** „Tres!"-Ruf mit Strafkarten, automatische Bot-Rufe, verfeinerte Bot-Heuristik, Accessibility- und Design-Feinschliff.
- **Epic 3 fertig:** Mehrspieler über Supabase (Lobby mit Raum-Code, anonyme Anmeldung, private Hände, Host-Übernahme nach 3 Sekunden, Bot-Übernahme für ausgefallene Plätze) und Deployment über GitHub Pages.
