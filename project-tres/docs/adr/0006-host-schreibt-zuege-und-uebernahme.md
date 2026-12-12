# 0006 - Nur der Host schreibt, Gäste senden Züge, Übernahme nach 3 Sekunden

## Status
Akzeptiert

## Kontext
Die Spiellogik ist unveränderlich und liegt im Client. Damit mehrere Geräte denselben Zustand sehen, muss festgelegt werden, wer ihn schreiben darf und was bei einem Host-Ausfall passiert. Spec 5/6 entscheiden: Datenbank als Zustandsspeicher, Übernahme nach 3 Sekunden, alter Host wird Gast.

## Entscheidung
- Der Host führt die Engine aus und ist die einzige Schreibautorität. Bei jedem Zug schreibt `commit_game` den vollständigen Zustand (`host_states`), den öffentlichen Zustand (`rooms.public_state`) und alle Hände (`hands`) atomar.
- Gäste dürfen nicht direkt schreiben. Die Oberfläche ruft `submit_move` auf; der Host liest die `moves`-Zeilen per Realtime, prüft sie mit der Engine, schreibt das Ergebnis und löscht die verarbeitete Zeile.
- Der Host aktualisiert `rooms.heartbeat_at` jede Sekunde. Fehlt das Signal länger als 3 Sekunden, ruft ein verbleibender Spieler `claim_host` auf. Die Funktion sperrt die Raumzeile (`for update`), prüft den Heartbeat erneut und setzt genau eine Person als neuen Host; parallele Aufrufe verlieren.
- Der neue Host lädt `host_states`, verarbeitet verbliebene `moves` und schreibt weiter. Der alte Host verliert Schreib- und Leserechte für fremde Hände und wird beim Zurückkommen normaler Gast.
- Fehlt ein Mensch am Zug, wartet das Spiel. Der Host kann den Platz über `players.auto_play` vorübergehend von der Bot-Heuristik spielen lassen und ihn später zurückgeben. Es gibt kein automatisches Zug-Zeitlimit.

## Konsequenzen
- Positiv: Keine konkurrierenden Schreiber; die Engine bleibt die einzige Regelquelle; Übernahme ist ohne Server möglich und gegen Rennen abgesichert.
- Positiv: Ein abgestürzter Host verliert höchstens den letzten, noch nicht geschriebenen Zug. Der letzte Commit ist immer konsistent.
- Negativ: Der Host-Browser ist der Spielserver; bei geschlossenem Tab oder aggressiv gedrosselten Hintergrund-Tabs kann ein anderer Spieler übernehmen.
- Negativ: `commit_game` schreibt bei jedem Zug den kompletten Zustand und alle Hände — für ein Freundschaftsspiel unproblematisch, aber nicht für große Runden gedacht.
- Negativ: Der Host sieht alle Hände (dokumentiert in ADR 0001/0005). Die 3-Sekunden-Grenze ist eine Festlegung der Spec.
