# 0001 - Session-Reihenfolge und Persistenz-Trennung

## Status
Akzeptiert

## Kontext
Spec 2 (Q6, Q7) legt fest: Die Reihenfolge der Türchen im Grid ist zufällig, einmal pro Tab gemischt und bleibt beim Reload erhalten. Der Fortschritt (gelöste Türchen) muss über Sessions hinweg bestehen bleiben. Die sequenzielle Freischaltung richtet sich nach der Tagesnummer, nicht nach der Position im Grid.

Optionen:
- Reihenfolge und Fortschritt beide in `localStorage` ablegen
- Reihenfolge in `sessionStorage`, Fortschritt in `localStorage` (gewählt)
- Reihenfolge nicht speichern, bei jedem Laden neu mischen

## Entscheidung
- Die Reihenfolge wird in `sessionStorage` unter `adventskalender.order` abgelegt. Eine ungültige Reihenfolge wird verworfen und neu erzeugt.
- Der Fortschritt wird in `localStorage` unter `adventskalender.solved` abgelegt.
- Die Freischaltung prüft nur, ob Türchen N-1 gelöst ist. Die Position im Grid spielt dafür keine Rolle.

## Konsequenzen
- Positiv: Der Reload behält die Reihenfolge, der Fortschritt bleibt dauerhaft erhalten, und die Logik lässt sich ohne Browser testen (`KeyValueStorage`-Interface).
- Negativ: Ein neuer Tab zeigt eine neue Reihenfolge. Wer den Kalender in mehreren Tabs öffnet, sieht unterschiedliche Anordnungen.
- Die Trennung macht einen späteren Wechsel auf ein Backend (Epic 3, aktuell vertagt) einfacher: Nur der Fortschritt müsste ausgelagert werden.

## Aktualisierung (Epic 2)

Die Fortschritts-Daten liegen jetzt unter `adventskalender.progress` als Objekt mit `version`, `solved` und `finaleSeen`. Der alte Schlüssel `adventskalender.solved` aus Epic 1 wird beim Laden entfernt, ohne Migration. Die Trennung von Session-Reihenfolge und Fortschritt bleibt bestehen.
