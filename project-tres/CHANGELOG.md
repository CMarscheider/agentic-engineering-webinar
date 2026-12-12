# Changelog – tres

## 2026-12-12 (Epic 1)

- Startbildschirm mit Auswahl von 1–3 Bots und „Spiel starten"
- Vollständiges Kartenset mit 108 Karten, 7 Handkarten pro Spieler:in und einer Zahlkarte als Startablage
- Karten legen nach Farbe, Zahl oder Symbol; Wild-Karten mit freier Farbwahl
- Sonderkarten: Aussetzen, Drehen, +2 und +4 — inklusive Stapeln gleich hoher oder höherer Draw-Karten und „Strafe aufnehmen"
- Ziehen nur, wenn keine Karte passt; eine passende gezogene Karte kann sofort gelegt werden, sonst endet der Zug
- Nachziehstapel wird aus dem Ablagestapel neu gemischt, wenn er leer ist
- Rundenende mit Gewinn-Screen, „Neue Runde" und „Zum Startbildschirm"
- Regel-Overlay mit Kurzregeln; das Spiel läuft währenddessen weiter
- Neon-Comic-Design, Tastaturbedienung, sichtbarer Fokus und `aria-live`-Status
- Spielbar auf Desktop und Handy

## 2026-12-12 (Epic 2)

- „Tres!"-Ruf: Nach der vorletzten Karte hast du 3 Sekunden Zeit zu rufen — sonst ziehst du 2 Strafkarten
- Bots rufen automatisch und tragen ein „TRES!"-Abzeichen, solange sie nur noch eine Karte haben
- Bots spielen schlauer: Sonderkarten zuerst, bevorzugt die Farbe, die sie am häufigsten halten, und beim Stapeln die günstigere Draw-Karte
- Der Ruf verfällt automatisch, wenn sich die Handkartenzahl wieder ändert
- Regel-Overlay um die Tres-Regel ergänzt; Fokus springt auf den Ruf-Button, Animationen respektieren reduzierte Bewegung
- Nach dem Ruf-Fenster bleibt der Tastaturfokus in der Hand; „Tres gerufen" und „2 Strafkarten gezogen" werden angesagt; der Regeln-Button pausiert während des Fensters
