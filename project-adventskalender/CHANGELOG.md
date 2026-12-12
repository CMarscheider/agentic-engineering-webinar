# Changelog – Adventskalender-Quiz

## 2026-12-12

- Kalender mit 24 Türchen in zufälliger Reihenfolge, unregelmäßig große Kacheln, Türchen 24 am größten
- Türchen werden der Reihe nach freigeschaltet, nur das nächste offene ist spielbar
- Multiple-Choice-Quiz pro Türchen mit Rückmeldung bei richtig und falsch
- Kleine Belohnung pro Türchen mit eigenem Motiv
- Fortschritt bleibt nach dem Neuladen erhalten und wird zwischen geöffneten Tabs abgeglichen
- Fortschritt lässt sich zurücksetzen
- Das Quiz funktioniert auch, wenn der Browser Website-Daten blockiert (dann ohne Speicherung über Neuladen)
- Schließen-Button ist sofort sichtbar, auch nach einer falschen Antwort

## 2026-12-12 (Datums-Regel)

- Türchen öffnen sich nur bis zum heutigen Datum, verpasste Tage lassen sich der Reihe nach nachholen
- Vor dem 1. Dezember ist kein Türchen offen, ab dem 25. Dezember alle bis 24

## 2026-12-12 (Epic 2)

- Türchen 12: Texteingabe, Groß- und Kleinschreibung spielen keine Rolle
- Türchen 18: Geschicklichkeitsaufgabe mit 20 Sekunden oder ohne Zeitlimit
- Finale nach Türchen 24 mit Schnee und Christbaumkugeln, danach jederzeit über „Finale ansehen“
- Fortschritt wird versioniert gespeichert; der Stand aus Epic 1 wird zurückgesetzt

## 2026-12-12 (Design)

- Kalender ist jetzt ein gleichmäßiges Raster aus 24 gleich großen, eckigen Kacheln
- Keine Türchen mehr, die größer sind oder beim Überfahren herausspringen
- Entscheidung in ADR 0002 dokumentiert

## 2026-12-12 (Projektabschluss)

- Start- und Projekt-Doku (`README.md`) mit Ablauf, Aufbau und bewussten Grenzen ergänzt
- Akzeptanzkriterien geprüft; Farbkontraste (WCAG AA) und Tastaturbedienung verifiziert
- Alle Tests und der Produktions-Build laufen durch

## 2026-12-12 (Datumsregel-Schalter)

- Schalter „Datumsregel aktiv" im Kopfbereich hinzugefügt
- Ausgeschaltet sind alle Türchen unabhängig vom Datum der Reihe nach spielbar; die Reihenfolge bleibt bestehen
- Einstellung wird gespeichert und zwischen offenen Tabs abgeglichen
- Entscheidung in ADR 0003 dokumentiert

## 2026-12-12 (Finale)

- Das Finale füllt jetzt den gesamten Bildschirm; Schnee und Kugeln laufen über die ganze Fläche, der Inhalt ist zentriert
