# Spec 3 – Adventskalender-Quiz: Datums-Regel

## Meta

- **Nummer:** 3
- **Erstellt:** 2026-12-12
- **Status:** Abgeschlossen
- **Quelle:** Nutzeranweisung im Chat nach Epic 1

## Änderung gegenüber früheren Beschlüssen

Spec 1, Beschluss 5 (Datums-Logik entfällt) wird aufgehoben. Die Datums-Regel gilt ab sofort immer, ohne Toggle `DATE_LOCK_ENABLED`.

## Beschluss

1. Es dürfen nur Türchen geöffnet werden, deren Nummer nicht größer ist als der heutige Tag im Dezember.
2. Die Reihenfolge bleibt: Türchen N braucht gelöstes Türchen N-1. Verpasste Tage lassen sich der Reihe nach nachholen.
3. Vor dem 1. Dezember ist kein Türchen offen. Ab dem 25. Dezember sind alle Türchen bis 24 freigegeben.
4. Das Datum kommt aus der lokalen Uhr des Geräts.
5. Zukünftige Türchen bleiben gesperrt, auch wenn die vorherigen gelöst sind.

## Akzeptanzkriterien

- Am 5. Dezember sind nur Türchen 1 bis 5 anklickbar (bei sequenzieller Lösung).
- Am 12. Dezember sind höchstens Türchen 1 bis 12 anklickbar.
- Ein Türchen nach dem heutigen Datum bleibt gesperrt, auch wenn Türchen 1 bis N-1 gelöst sind.
- Vor dem 1. Dezember ist kein Türchen anklickbar.
