# tres – Kartenfarben-Duell

Ein schnelles Shedding-Kartenspiel im Browser: Du spielst gegen 1–3 Bots und musst als Erste:r alle Handkarten loswerden. Karten passen über Farbe, Zahl oder Symbol; Sonderkarten drehen die Runde, überspringen Gegner oder zwingen zum Nachziehen.

## Starten

```bash
cd project-tres
npm install
npm start
```

Danach im Browser öffnen: <http://localhost:4200>

### Tests und Produktions-Build

```bash
npm test -- --watch=false
npm run build
```

## Spielen

- Auf dem Startbildschirm 1, 2 oder 3 Bots wählen und „Spiel starten" drücken.
- Eine Karte anklicken, die zur oberen Ablagekarte passt (Farbe, Zahl oder Symbol) oder eine Wild-Karte. Bei Wild wählst du die neue Farbe.
- „Karte ziehen" ist nur aktiv, wenn keine Karte passt. Passt die gezogene Karte, kannst du sie sofort legen oder den Zug beenden.
- Bei einer offenen Strafe (+2/+4) kannst du mit einer gleich hohen oder höheren Draw-Karte stapeln oder die Strafe aufnehmen — andere Karten sind dann gesperrt.
- Nach deiner vorletzten Karte erscheint der **„Tres!"-Button**: Du hast 3 Sekunden Zeit zu rufen, sonst ziehst du 2 Strafkarten. Bots rufen automatisch und werden mit einem „TRES!"-Abzeichen markiert.
- „Regeln" öffnet jederzeit eine Kurzreferenz. Das Spiel läuft weiter, während das Fenster offen ist.
- Wer zuerst keine Karten mehr hat, gewinnt. Danach: „Neue Runde" mit derselben Bot-Anzahl oder zurück zum Startbildschirm.

Farben sind nie das einzige Merkmal: Jede Farbe hat zusätzlich ein eigenes Symbol (Rot ●, Gelb ★, Grün ▲, Blau ■), Wild-Karten tragen ein W.

Die Bots spielen mit einer einfachen Heuristik: Sonderkarten bevorzugt, sonst die Farbe, die sie am häufigsten auf der Hand haben; beim Stapeln nehmen sie die günstigere Draw-Karte. Sie sehen ausschließlich ihre eigene Hand und öffentliche Tischinformationen.

## Aufbau

```
project-tres/
├── src/app/
│   ├── game/               # reine Spiellogik ohne DOM/Angular
│   │   ├── cards.ts        # Kartentypen, Deck, Mischen
│   │   ├── game.ts         # Zustand, Züge, Sonderkarten, Rundenende
│   │   └── bot.ts          # Bot-Sicht und einfache Zugwahl
│   ├── game-table/         # Spieltisch, Hand, Dialoge, Ergebnis
│   ├── playing-card/       # Darstellung einer Karte
│   ├── start-screen/       # Bot-Auswahl und Spielstart
│   └── app.ts              # Bildschirmwechsel und Bot-Züge
├── specs/                  # gehärtete Specs (Grill-Runden)
├── docs/adr/               # Architektur-Entscheidungen
└── CHANGELOG.md
```

Die Spiellogik ist unveränderlich (State rein → neuer State raus) und wird mit Vitest getestet. Die Angular-Komponenten enthalten keine Regel-Logik.

## Stand

- **Epic 1 fertig:** Spielkern, alle Sonderkarten inkl. Stapeln, Ziehen/Nachmischen, Rundenende, Startbildschirm und Regel-Overlay.
- **Epic 2 fertig:** „Tres!"-Ruf mit Strafkarten, automatische Bot-Rufe, verfeinerte Bot-Heuristik, Accessibility- und Design-Feinschliff.
- **Epic 3 optional:** eigenes Feature (Ausgangsidee Multiplayer) über `/plan-custom-epic`.
