# 0002 - Einfacher Bot bereits in Epic 1

## Status
Akzeptiert

## Kontext
Der Plan ordnet Bots Epic 2 zu ("Bots & Tres!-Ruf"), aber Epic 1 soll laut Akzeptanzkriterien eine spielbare Partie liefern. Ohne Gegner lässt sich der Spielkern nicht end-to-end prüfen.

Optionen:
- Epic 1 nur mit einer Debug-Oberfläche ohne Gegner ausliefern
- Einen minimalen Bot in Epic 1 einbauen und die Heuristik in Epic 2 verfeinern (gewählt)
- Bots komplett vorziehen und Epic 2 auf den Ruf beschränken

## Entscheidung
- Epic 1 enthält in `src/app/game/bot.ts` eine minimale Zugwahl: erste spielbare Karte legen, Wild-Farbe nach der häufigsten eigenen Farbe wählen, bei offener Strafe stapeln oder aufnehmen, sonst ziehen.
- Die Bot-Sicht enthält nur die eigene Hand und öffentliche Informationen; fremde Hände sind technisch nicht erreichbar.
- Epic 2 erweitert die Heuristik (Sonderkarten bevorzugen, Farbe halten) und ergänzt den „Tres!"-Ruf.

## Konsequenzen
- Positiv: Epic 1 ist eine vollständig spielbare Partie und im Browser prüfbar; Epic 2 baut auf einer getesteten Bot-Schnittstelle auf.
- Negativ: Ein Teil der Epic-2-Arbeit (Grund-Bot) entsteht bereits in Epic 1; die Abgrenzung ist im Changelog dokumentiert.
