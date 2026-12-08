---
name: plan-custom-epic
description: Plant ein Feature bzw. Epic, das NICHT Teil des vorgegebenen Projektumfangs ist (z. B. das offene Epic 3 oder eine eigene Erweiterung) — klärt zuerst Zielbild, Stack, Kenntnisstand und verfügbare Ressourcen der Person, stellt dazu passende Umsetzungsoptionen vor und übergibt dann an /grilling. Use when a participant wants to start an open Epic or add their own feature that the plan does not specify yet.
---

Dieser Skill ist der **Einstieg für Epics, die im Plan nicht vorgegeben sind** — also das optionale „offene" Epic (z. B. Epic 3 in `uno-plan.md`) oder jede eigene Erweiterung, die eine Person selbst ergänzen möchte. Er läuft **vor** `/grilling`: Erst wird geklärt, **was die Person kann und hat**, dann wird gemeinsam geplant.

Nicht verwenden für Epics, die der Plan bereits vollständig zuschneidet (Epic 1/2, vorgegebene optionale Epics): Die werden direkt mit `/grilling` gehärtet und mit `/implement-spec` gebaut.

## Warum es diesen Skill gibt

Die Teilnehmenden haben sehr unterschiedliche Vorkenntnisse und Ressourcen. Es gibt drei Stacks — **Frontend** (HTML/CSS/JS, TypeScript, Angular, Backend-as-a-Service wie Firebase/Supabase), **Backend** (Python, Django, Django REST Framework) und **DevSecOps** (Python, Linux, Docker & Compose, GitHub Actions) — und die meisten sind **Quereinsteiger:innen** in ihrem Stack; ihr Wissen hängt vom Kursfortschritt ab. Wer erst den Frontend-Teil abgeschlossen hat, kann architektonische Entscheidungen (Server, Datenhaltung, Deployment) kaum beurteilen; wer DevSecOps-Kenntnisse hat, schon eher.

Was machbar ist, bestimmen deshalb **Kenntnisstand und — wo das Feature sie braucht — Ressourcen**, nicht nur der Wunsch. Der Spielraum ist bewusst nicht für alle gleich: Wer nur Frontend-Wissen und statisches Hosting hat, hat **wenig Spielraum**; je weiter jemand im Kurs ist, desto mehr ist möglich. Das ist gewollt.

## Prozess

Beginne mit der eigentlichen Planung des Features **erst, wenn die Klärung (Schritt 1–5) abgeschlossen ist.** In dieser Phase ist Nachfragen ausdrücklich erwünscht (siehe `CLAUDE.md` → Zusammenarbeit) — aber nur nach dem, was für dieses Feature wirklich relevant ist.

1. **Zielbild.** Frage, **was gebaut werden soll** (eine Idee aus dem Plan, z. B. Abschnitt „Optionale Erweiterungen", oder etwas ganz Eigenes), und lass die Person das Zielbild **in eigenen Worten** beschreiben. Hake bei vagen Aussagen nach, gib aber noch keine Lösung vor.
2. **Stack & Kenntnisstand klären.** Frage **bewusst und konkret** nach dem Stack (Frontend, Backend oder DevSecOps) und dem Wissensstand:
   - **Kursfortschritt** und was die Person **tatsächlich schon gemacht hat**, nicht nur, was im Lehrplan stand (z. B. schon einmal einen Server eingerichtet oder etwas deployt? mit Datenbanken, APIs, Docker oder CI gearbeitet?).
   - Schließe den Kenntnisstand **nicht allein aus dem Stack** — er variiert von Person zu Person.
3. **Ressourcenbedarf prüfen.** Entscheide anhand des Zielbilds, ob das Feature **etwas braucht, das das bestehende Projekt noch nicht hat** — z. B. einen Server oder Dienst, eine Datenbank oder geräteübergreifende Daten, Konten, Deployment-Änderungen, Kosten oder Limits. Sag der Person **kurz, wie du das einschätzt und warum**, damit sie widersprechen kann.
   - **Kein Zusatzbedarf** (rein im Browser lösbar, z. B. Statistik über `localStorage`, Bot-Schwierigkeit, Soundeffekte, Layout- oder Regelvarianten): **überspringe Schritt 4.** Frage dann **nicht** nach Hosting, Accounts, Domain oder Zahlungsmethode. Der Kenntnisstand (Schritt 2) bleibt relevant, weil er Umfang und Erklärtiefe bestimmt.
   - **Zusatzbedarf oder unklar:** weiter mit Schritt 4. Im Zweifel nachfragen, ob etwas davon im Spiel ist, statt es anzunehmen.
4. **Ressourcen klären** (nur bei Zusatzbedarf). Finde **so genau wie möglich** heraus, was zur Verfügung steht — beschränkt auf das, was für dieses Feature zählt. Nimm nichts aus der Tabelle unten als gegeben an, sondern **frage nach**:
   - Wo wird gehostet (FTP-Webspace — kann er wirklich nur statische Dateien oder auch PHP/Node? —, eigene VM mit SSH/root, Docker erlaubt)?
   - Gibt es einen Backend-as-a-Service-Account (welcher, schon eingerichtet)?
   - Domain und HTTPS? Eine Zahlungsmethode, falls ein Dienst sie verlangt?
   - Wie viel Zeit ist realistisch?

   **Fakten, die du selbst nachschlagen kannst** (Dienst-Limits, Tarife, Dokumentation), recherchierst du selbst (z. B. `/deep-research` oder Websuche) — du fragst die Person nicht danach. Belege Behauptungen über Dienste mit einer Quelle und markiere, was du nicht verifizieren konntest.
5. **Passende Optionen vorstellen.** Lege auf Basis von Schritt 2 (und 4, falls durchgeführt) **zwei bis drei realistische Umsetzungsoptionen** vor, die zum Kenntnisstand und zu den Ressourcen passen. Gibt es nur einen sinnvollen Weg, nenne diesen mit Begründung, statt Optionen zu erfinden:
   - verständlich erklärte **Vor- und Nachteile**, **Aufwand** und **Grenzen** (was die Option z. B. bei Sicherheit, Ausfällen oder Skalierung *nicht* leistet),
   - **eine klare Empfehlung** mit Begründung,
   - Optionen, die für den Stand zu komplex wären, nennst du **kurz mit Begründung**, statt sie stillschweigend wegzulassen.

   Entscheidungen, die die Person fachlich nicht beurteilen kann, triffst du **als begründete Empfehlung** und dokumentierst sie später als ADR — aber immer mit den **Folgen in einfachen Worten** erklärt, nicht als Fait accompli. Wenn die Ressourcen das Feature nicht tragen, sag das offen und schlage eine kleinere Variante oder ein anderes Feature vor (die Person darf das Epic auch verkleinern oder weglassen).
6. **Planen mit `/grilling`.** Übergib an `/grilling` (bzw. `/plan`, falls ein ganz neues Teilprojekt entsteht) und plane Aufbau, Umfang und Abgrenzung **gemeinsam mit der Person**:
   - Gib **keine fertige Fragen- oder Lösungsliste** für das Feature vor — die Person soll die offenen Punkte selbst herausarbeiten; du hakst nach, deckst Lücken auf und gibst Empfehlungen.
   - Passe **Niveau und Wortwahl** der Fragen und Erklärungen an den Kenntnisstand aus Schritt 2 an.
   - Die Ergebnisse aus Schritt 2–5 gehören als Abschnitt **„Ausgangslage der Teilnehmerin / des Teilnehmers"** (Stack, Kenntnisstand, Ressourcen, gewählte Option) in die nächste `project-<name>/specs/specN.md`.
7. **Festhalten & umsetzen.** Spec-Protokoll wie bei Epic 1/2, große Entscheidungen als ADR (`project-<name>/docs/adr/`), danach Umsetzung mit `/implement-spec` (Branch, Design-Politur, Review, Changelog wie gewohnt).

## Leitplanken

- Die Leitplanken des jeweiligen Plans für das offene Epic gelten unverändert (z. B. Spiellogik als einzige Quelle der Wahrheit, bestehende Epics laufen weiter). Hinweise zum konkreten Feature stehen im Plan selbst.
- **YAGNI:** Plane nur, was die Person will — keine zusätzlichen Features „weil es naheliegt".
- Der Zeitrahmen eines Workshops ist knapp: lieber ein **kleiner, sauber fertiger** Zuschnitt als ein großer, der nicht fertig wird.

## Typische Ausgangslagen (nur Orientierung — nie als Annahme verwenden, immer erst nachfragen)

| Stack | Meist vorhandene Ressourcen | Typischer Kenntnisstand |
| --- | --- | --- |
| Frontend | FTP-Webspace **ohne PHP** (nur statische Dateien), Account bei einem Backend-as-a-Service (z. B. Firebase, Supabase) | Frontend-Kenntnisse; Server, Datenbanken und Deployment meist neu |
| Backend | eigene VM | Python/Django/DRF; nur grundlegende Deployment-Kenntnisse |
| DevSecOps | eigene VM | Python, Linux, Docker & Compose, GitHub Actions; etwas bessere Deployment-Kenntnisse |

Die Werte sind Durchschnitte; einzelne Teilnehmende weichen deutlich ab.
