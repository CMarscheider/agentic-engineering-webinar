# 0002 - Uniformes rechteckiges Türchenraster

## Status
Akzeptiert

## Kontext
Der ursprüngliche Plan (Epic 1) verlangte ein unregelmäßiges Grid mit unterschiedlich großen Kacheln, Türchen 24 am größten. Beim Review des fertigen Kalenders wünschte sich der Nutzer ausdrücklich ein komplett rechteckiges Erscheinungsbild ohne Türchen, die größer sind oder beim Überfahren herausspringen.

Optionen:
- Unregelmäßiges Grid beibehalten und nur die abgerundeten Ecken entfernen
- Alle Türchen gleich groß machen, Ecken begradigen, Hover-Hüpfen entfernen (gewählt)
- Zusätzlich auch die zufällige Anordnung der Nummern aufgeben

## Entscheidung
- Alle 24 Türchen haben dieselbe Größe in einem festen 8×3-Raster (mobil 4 Spalten).
- Die Sondergrößen (`door--xl`, `door--wide`, `door--tall`) und der Hover-Versatz (`translateY`) entfallen. Rückmeldung beim Überfahren erfolgt nur noch über einen goldenen Innenrahmen.
- Die zufällige Reihenfolge der Nummern bleibt erhalten (Spec 2/ADR 0001).
- Das `--radius`-Token steht global auf `0`, damit auch Dialoge und Buttons eckig sind.

## Konsequenzen
- Positiv: Ruhiges, gleichmäßiges Raster; keine Kachel ragt heraus oder verschiebt sich beim Überfahren.
- Negativ: Die im Plan vorgesehene optische Hervorhebung von Türchen 24 entfällt; das Finale bleibt aber inhaltlich besonders.
- Die Änderung ist rein visuell — Spiellogik, Freischaltung und Persistenz sind unverändert.
