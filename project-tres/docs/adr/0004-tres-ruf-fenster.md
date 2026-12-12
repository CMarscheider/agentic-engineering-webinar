# 0004 - Tres-Ruf-Fenster und Strafkarten

## Status
Akzeptiert

## Kontext
Der Plan verlangt: Nach der vorletzten Karte erscheint der „Tres!"-Button, er bleibt aktiv bis zum Beginn des nächsten Zuges, sonst zieht die menschliche Spielerin 2 Strafkarten. Bei Bots gibt es keinen natürlichen menschlichen Zeitpunkt, an dem der nächste Zug „beginnt" — ohne Kunstpause wäre das Fenster null Sekunden lang.

Optionen:
- Ruf nur während des eigenen Zuges erlauben (weicht vom Plan ab)
- Den nächsten Bot-Zug sofort starten und den Ruf nur als Anzeige führen (unfair)
- Ein festes, sichtbares Zeitfenster vor dem nächsten Zug (gewählt)

## Entscheidung
- Die Engine markiert nach dem Legen der vorletzten menschlichen Karte `tresPending`.
- Die Oberfläche pausiert daraufhin **3 Sekunden** lang alle Aktionen und Bot-Züge. Nur der fokussierte „Tres! rufen"-Button ist bedienbar.
- Wird er geklickt, verschwindet die Warnung, ein „TRES!"-Abzeichen erscheint und der nächste Zug beginnt.
- Verstreicht das Fenster, zieht die menschliche Spielerin 2 Strafkarten (`applyTresPenalty`); danach beginnt der nächste Zug.
- Bots rufen automatisch: Erreicht ein Bot eine Handkarte, wird er sofort in `tresCalled` eingetragen.
- Ändert sich eine Hand weg von genau einer Karte (z. B. durch eine Strafe), verfällt der Ruf automatisch.

## Konsequenzen
- Positiv: Das Fenster ist sichtbar, fair und unabhängig vom Bot-Tempo; Tastaturfokus springt direkt auf den Ruf-Button; reduzierte Bewegung wird respektiert.
- Negativ: Die Dauer von 3 Sekunden ist eine Festlegung, die der Plan offen lässt. Sie ist lang genug zum Reagieren und kurz genug, um den Spielfluss nicht zu bremsen.
- Der nächste Zug „beginnt" erst nach dem Fenster; das entspricht der Formulierung des Plans.
