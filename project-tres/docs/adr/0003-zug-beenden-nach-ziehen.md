# 0003 - Zug beenden nach passender gezogener Karte

## Status
Akzeptiert

## Kontext
Der Plan sagt: Wird eine Karte gezogen und passt sie, darf sie sofort gespielt werden, sonst endet der Zug. Offen bleibt, ob man trotz passender gezogener Karte den Zug auch beenden darf.

Optionen:
- Nur die gezogene Karte spielen dürfen, kein Beenden (Spieler:in könnte feststecken)
- Nach dem Ziehen jede passende Karte spielen dürfen
- Nur die gezogene Karte spielen dürfen, zusätzlich „Zug beenden" (gewählt)

## Entscheidung
- Der Zustand merkt sich die gezogene Karte (`drawnCardId`). Solange sie gesetzt ist, ist ausschließlich diese Karte legbar.
- Zusätzlich erscheint der Button „Zug beenden", der die Markierung löscht und den Zug weitergibt.
- Der Bot legt eine passende gezogene Karte automatisch, um den Ablauf einfach zu halten.

## Konsequenzen
- Positiv: Niemand steckt fest; die Regel „nur die gezogene Karte ist sofort spielbar" bleibt klar; die UI zeigt genau eine gültige Aktion.
- Negativ: Ein zusätzlicher Button erscheint nur in diesem Fall — eine kleine, aber notwendige Erweiterung der im Plan genannten Interaktionen.
