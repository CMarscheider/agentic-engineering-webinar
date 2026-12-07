---
name: design
description: Poliert die UI/UX eines gebauten Features oder Epics (Typografie, Spacing, Farbe, Microinteractions) für vanilla HTML/CSS/JS, Vite, Angular & Co. Use when a feature works functionally and needs a visual/UX finishing pass before it counts as done.
---

Dieser Skill ist der **Politur-Schritt** innerhalb von `/implement-spec`: Code funktioniert bereits, aber Optik/Bedienbarkeit sind noch nicht final. Ziel ist ein spürbar fertigeres Ergebnis, ohne die Scope des Epics zu sprengen.

## Wann einsetzen

- Am Ende eines Epics, bevor Code-Review & Changelog passieren.
- Nicht für reine Backend-/Logik-Epics ohne sichtbare UI.

## Prozess

1. **Ist-Zustand ansehen.** Die betroffene Seite/Komponente im Browser öffnen (lokal starten, nicht nur Code lesen) und mit den Akzeptanzkriterien/der Spec abgleichen.
2. **Konsistenz prüfen.** Eine einzige, durchgängige Basis für das gesamte Projekt verwenden statt pro Komponente neu zu erfinden:
   - **Farbpalette:** 1 Akzentfarbe + neutrale Grau-/Hintergrundtöne, genug Kontrast (WCAG AA, siehe Spec-Abschnitt Accessibility).
   - **Typografie:** eine Schriftfamilie, klare Größenstufen (z. B. für H1/H2/Body/Small), keine zufälligen Einzelgrößen.
   - **Spacing:** ein Vielfaches einer Basiseinheit (z. B. 4px/8px-Raster) statt beliebiger Pixelwerte.
   - **Radius/Schatten:** einheitlich für Karten/Buttons/Inputs, nicht pro Element neu gewählt.
3. **Zustände abdecken.** Hover/Focus/Active/Disabled/Error-Zustände für interaktive Elemente nicht vergessen — nicht nur den Default-Zustand stylen.
4. **Kleine Microinteractions statt großem Aufwand.** Sanfte Transitions (z. B. `transition: all .15s ease`) für Hover/Öffnen/Schließen reichen oft; keine aufwändigen Animationsbibliotheken ohne Anforderung.
5. **Mobile/Responsive nicht vergessen.** Mindestens eine schmale Breite (z. B. 375px) kurz gegenprüfen, wenn das Projekt auf Endgeräten laufen soll.
6. **Accessibility gegenchecken.** Kontrast, Fokus-Reihenfolge, sinnvolle Alt-Texte/ARIA-Labels wo nötig — Grundlage sind die Accessibility-Kriterien aus der Spec.
7. **Scope beachten.** Politur betrifft das gebaute Feature — keine projektweite Redesign-Runde ungefragt starten, auch wenn man beim Durchsehen Verbesserungspotenzial an anderer Stelle sieht (das ggf. kurz im Changelog/als Hinweis vermerken, nicht einfach mit umbauen).

## Ergebnis

Ein Epic gilt UI-seitig erst als fertig, wenn ein Durchgang mit diesem Skill gemacht wurde — direkt danach folgen Code-Review und Changelog-Eintrag (siehe `implement-spec`-Skill).
