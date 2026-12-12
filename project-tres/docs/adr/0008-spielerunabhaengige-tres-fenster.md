# 0008 - Tres-Fenster pro Spieler:in statt ein globales Flag

## Status
Akzeptiert

## Kontext
Epic 2 kannte genau einen Menschen an Index 0 und ein Boolean `tresPending`. Im Mehrspieler können mehrere Menschen gleichzeitig nur noch eine Karte halten; jeder braucht ein eigenes 3-Sekunden-Fenster. Spec 3 (Q5) fordert diese Verallgemeinerung. Ein einzelnes globales Fenster würde außerdem alle Spieler:innen blockieren, sobald eine Person zurufen muss.

## Entscheidung
- `GameState.tresPending: boolean` wird durch `tresOpen: number[]` ersetzt; `tresCalled` bleibt eine Indexliste.
- `playCard` öffnet das Fenster für jede menschliche Person, die auf eine Karte heruntergeht; Bots rufen automatisch.
- `callTres(state, playerIndex)` und `applyTresPenalty(state, playerIndex)` arbeiten auf genau einer Person. `syncTres` schließt Fenster, sobald sich die Handkartenzahl ändert.
- Eine separate, DOM-freie Ansichtsschicht (`game/tableView.ts`) übersetzt den vollen Zustand bzw. den öffentlichen Zustand in ein `TableView`. `GameTable` ist nur noch Darstellung und kennt keine Regeln.
- Der öffentliche Zustand (`toPublicGameState`) enthält keine Handkarten, aber Handanzahlen, aktuelle Farbe, Ablage, Strafen, offene Fenster und Gewinner:in.

## Konsequenzen
- Positiv: Die bestehende Engine bleibt die einzige Regelquelle und funktioniert unverändert für Einzel- und Mehrspieler.
- Positiv: Ein offenes Fenster blockiert nur die betroffene Person, nicht die ganze Runde.
- Positiv: Gast-Ansichten können ohne fremde Hände berechnet werden; die Oberfläche ist für Host und Gast dieselbe.
- Negativ: Alle Aufrufer mussten von einem Boolean auf Indizes umgestellt werden; Tests wurden entsprechend ergänzt.
