# Spec 2 – Adventskalender-Quiz: Grill-Runde 2

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `project-adventskalender/specs/spec1.md` (Frontier Q6–Q10)

## Ausgangslage

Runde 1 hat Stack (Vite + TypeScript), Grid-Anordnung (zufällig pro Session), Belohnung (Bild/Animation pro Türchen), Optik (festlich-warm) und das Entfallen der Datums-Logik festgelegt. Keine Smileys im Projekt. Offen waren daraus die Folgefragen Q6–Q10.

## Design-Tree dieser Runde

### Q6 – **Geltungsbereich der zufälligen Mischung**
- Option A: pro Browser-Tab (`sessionStorage`), beim Reload bleibt die Reihenfolge gleich
- Option B: pro Besuch, bei jedem Laden neu
- Option C: dauerhaft pro Browser (`localStorage`)

**Antwort des Nutzers:** A (pro Tab, `sessionStorage`)

### Q7 – **Hervorhebung des aktuellen Türchens**
- Option A: nächstes spielbares Türchen hervorheben (Rahmen, Text „Heute dran“)
- Option B: nur Zustandsanzeige, keine Hervorhebung
- Option C: Hinweis-Leiste mit Link zum nächsten Türchen

**Antwort des Nutzers:** B (nur Zustandsanzeige, keine Hervorhebung)

### Q8 – **Herkunft der Belohnungs-Bilder/Animationen**
- Option A: selbst mit CSS und SVG erstellen
- Option B: eigene Bilder, die später hinzugefügt werden
- Option C: mit einem Bildgenerator erstellen

**Antwort des Nutzers:** A (selbst mit CSS und SVG erstellen, keine Bild-Dateien). Korrektur: zunächst war C gewählt, der Nutzer hat die Antwort geändert.

### Q9 – **Accounts-Epic 3 (json-server, Profile)**
- Option A: nein, zunächst nur Epic 1 und 2
- Option B: ja, als optionales drittes Epic
- Option C: später entscheiden

**Antwort des Nutzers:** C (später entscheiden)

## Beschlüsse

1. **Mischung:** Die Reihenfolge der Türchen wird pro Tab in `sessionStorage` gespeichert. Ein Reload behält die Reihenfolge. Der Fortschritt (gelöst, aktueller Stand) liegt in `localStorage` und bleibt über Sessions erhalten.
2. **Zustandsanzeige:** Jedes Türchen zeigt seinen Zustand (verriegelt, offen, gelöst) per Text oder Icon und `aria-label`. Es gibt keine zusätzliche Hervorhebung des nächsten Türchens.
3. **Belohnungs-Grafiken:** Alle Belohnungen werden mit CSS und SVG umgesetzt. Es gibt keine Bild-Dateien im Projekt und keinen Bildgenerator.
4. **Epic 3 vertagt:** Das Accounts-Epic ist bewusst nicht Teil dieses Projektumfangs, bis der Nutzer es neu entscheidet. Epic 1 und 2 sind der Umfang.
5. Aus Runde 1 gelten weiterhin: Vite + TypeScript, Optik festlich-warm, keine Datums-Logik, keine Smileys.

## Frontier / Nächste Runde

- **Q10 (aus Beschluss 3):** Entfallen, durch die Antwort auf Q8 geklärt.
- **Q11 (aus Beschluss 1 und 4):** Farbpalette und Typografie. Bewusst im Design-Schritt (`design`) festzulegen, nicht in der Spec. Kein Blocker für die Umsetzung.
- **Bestätigung ausstehend:** Der Nutzer muss bestätigen, dass das gemeinsame Verständnis erreicht ist. Erst dann ist die Session beendet.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Grid, Belohnung, Optik, Datums-Logik, keine Smileys | Abgeschlossen, Frontier nach spec2 übertragen |
| spec2.md | Grill-Runde 2: Mischung, Zustandsanzeige, Belohnungen nur CSS/SVG, Epic 3 vertagt | Antworten eingearbeitet, Bestätigung durch Nutzer ausstehend |
