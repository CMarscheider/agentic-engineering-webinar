# 0001 - Angular mit DOM-freier Spiellogik

## Status
Akzeptiert

## Kontext
Spec 1 (Q1 C) legt Angular als Stack fest. Der Projektplan verlangt zusätzlich, die Spiellogik in einer eigenen Datei ohne DOM- und Angular-Abhängigkeit als reine Funktionen/State-Machine abzulegen und mit Vitest zu testen (Akzeptanzkriterium).

Optionen:
- Regeln direkt in den Komponenten (wenig Dateien, aber schlecht testbar)
- Logik in einem injizierbaren Angular-Service (testbar, aber an Angular gebunden)
- Eigene reine Module ohne Framework-Importe (gewählt)

## Entscheidung
- `src/app/game/` enthält Kartentypen, Deck, Regeln und Bot-Sicht ohne Importe aus Angular oder dem DOM.
- Aktionen sind unveränderlich: `playCard`, `drawCard`, `takePenalty` und `endTurn` nehmen einen `GameState` und geben einen neuen zurück.
- Komponenten rufen ausschließlich diese Funktionen auf und enthalten keine Regel-Logik.
- Tests laufen mit Vitest über den Angular-Testbuilder.

## Konsequenzen
- Positiv: Regeln sind ohne Browser vollständig testbar; Epic 2 und ein späterer Mehrspieler-Modus können dieselbe Logik nutzen; kein verstecktes Regelwissen in Klick-Handlern.
- Negativ: Mehr Dateien und Boilerplate als bei einer reinen Komponenten-Lösung; die UI muss ungültige Aktionen abfangen.
- Die Bot-Sicht (`BotView`) enthält bewusst nur die eigene Hand und öffentliche Tischinformationen — kein Zugriff auf fremde Hände.
