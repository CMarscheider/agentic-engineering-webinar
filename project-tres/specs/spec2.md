# Spec 2 – tres: Grill-Runde 2

## Meta

- **Nummer:** 2
- **Erstellt:** 2026-12-12
- **Status:** Antworten eingearbeitet
- **Quelle:** `specs/spec1.md`

## Ausgangslage

Runde 1 hat Stack (Angular), Regeln-Overlay, Startbildschirm mit 1–3 Bots, eine bunte/verspielte Optik und volle Handy-Nutzung beschlossen. Daraus ergeben sich drei offene Detailfragen: Was „Neue Runde" nach einem Gewinn tut, ob das Spiel pausiert, während das Regel-Overlay offen ist, und wie „bunt und verspielt" konkret aussehen soll.

## Design-Tree dieser Runde

### Q1 – **Rundenwechsel**

Was passiert nach einem Gewinn, wenn „Neue Runde" gewählt wird?

- Option A: „Neue Runde" startet **sofort mit derselben Bot-Anzahl**; ein zusätzlicher Button „Zum Startbildschirm" erlaubt eine neue Auswahl.
- Option B: „Neue Runde" führt **immer zum Startbildschirm**, wo die Bot-Anzahl neu gewählt wird.
- Option C: Es gibt nur „Neue Runde" mit fester Bot-Anzahl, keinen Weg zurück zum Start.

➡️ Empfehlung: **A.** Schnelles Weiterspielen bleibt möglich, ohne dass man die Auswahl erneut durchklicken muss; wer wechseln will, kommt über den Startbildschirm-Button dorthin.

**Antwort des Nutzers:** **A — gleiche Bot-Anzahl, plus Weg zum Startbildschirm.**

### Q2 – **Regeln-Overlay im laufenden Spiel**

Darf das Regel-Overlay jederzeit geöffnet werden, und was passiert in der Zwischenzeit?

- Option A: Overlay ist **jederzeit** erreichbar; solange es offen ist, **pausiert** das Spiel (keine Bot-Züge, keine ablaufende Ruf-Frist).
- Option B: Overlay ist nur während des eigenen Zuges verfügbar (Button sonst deaktiviert); das Spiel läuft ansonsten weiter.
- Option C: Overlay ist jederzeit erreichbar, das Spiel läuft im Hintergrund weiter.

➡️ Empfehlung: **A.** Kein Zug geht durch Nachlesen verloren, und die Bedienung bleibt einfach: Regeln öffnen, lesen, schließen, weiterspielen.

**Antwort des Nutzers:** **C — jederzeit erreichbar, das Spiel läuft im Hintergrund weiter.** Konsequenz: Die „Tres!"-Frist und Bot-Züge laufen während des Lesens weiter; das Overlay weist darauf hin.

### Q3 – **Design konkretisieren**

Was heißt „bunt und verspielt" für den Design-Durchgang in Epic 2?

- Option A: **Kräftige, freundliche Farben** (z. B. Koralle, Petrol, Sonnenblume, Beere) auf einem dunklen, leicht gemusterten Spieltisch; runde Karten, große Symbole, dezente Lege-/Hover-Animationen.
- Option B: **Pastellige Farben** auf hellem, weichem Hintergrund; sehr luftig und niedlich.
- Option C: **Knallig/neon** mit sehr hohem Kontrast und comicartigen Formen.

➡️ Empfehlung: **A.** Bunt und verspielt, aber Karten und Symbole bleiben klar lesbar; die vier Farben sind auch ohne Farbwahrnehmung über Buchstaben/Symbole unterscheidbar, und die Kontraste erfüllen WCAG AA.

**Antwort des Nutzers:** **C — knallig/neon, sehr hoher Kontrast, comicartige Formen.** Lesbarkeit und Farbunabhängigkeit bleiben Pflicht.

## Beschlüsse

1. **Rundenwechsel (Q1 A):** Der Gewinn-Screen bietet „Neue Runde" (gleiche Bot-Anzahl) und „Zum Startbildschirm" (neue Auswahl).
2. **Regeln im laufenden Spiel (Q2 C):** Das Overlay ist jederzeit erreichbar; das Spiel läuft im Hintergrund weiter. Bot-Züge und die „Tres!"-Frist laufen währenddessen. Das Overlay enthält einen Hinweis darauf. Der Zug der menschlichen Spielerin wird nicht automatisch gespielt, sondern wartet.
3. **Design (Q3 C):** Knallig/neon mit sehr hohem Kontrast und comicartigen Formen. Pflicht bleiben WCAG-AA-Kontraste und Unterscheidbarkeit der vier Farben über Buchstaben/Symbole, nicht nur über Farbe.

## Frontier / Nächste Runde

**Leer** — alle Entscheidungen sind geklärt. Nächster Schritt: `/implement-spec` mit Epic 1 (Spiel-Kern & Regeln). Das optionale Epic 3 folgt später über `/plan-custom-epic`.

## Änderungsprotokoll

| Spec | Inhalt | Status |
|------|--------|--------|
| spec1.md | Grill-Runde 1: Stack, Regeln, Start/Spieleranzahl, Optik, Responsive | Abgeschlossen |
| spec2.md | Grill-Runde 2: Rundenwechsel, Pause bei Regeln, Design-Konkretisierung | Abgeschlossen |
