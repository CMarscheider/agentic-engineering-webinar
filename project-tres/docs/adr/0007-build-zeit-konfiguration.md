# 0007 - Supabase-Zugangswerte zur Build-Zeit einsetzen

## Status
Akzeptiert

## Kontext
Die App wird als statische Seite über GitHub Pages ausgeliefert. Supabase-URL und Publishable Key sind öffentlich (sie stehen ohnehin im ausgelieferten JavaScript), sollen aber nicht fest im Repository verdrahtet sein. Spec 3/6 verlangen Repository-Variablen für den Build und eine lokale, ignorierte Datei für die Entwicklung.

## Entscheidung
- `scripts/generate-env.mjs` erzeugt eine gitignorierte `environment.local.ts` (Entwicklung/Tests) oder `environment.prod.ts` (Build) aus `SUPABASE_URL`/`SUPABASE_ANON_KEY` bzw. einer lokalen `.env.local`.
- `angular.json` ersetzt `environment.ts` per `fileReplacements` je Konfiguration; die eingecheckte Datei bleibt ein leerer Platzhalter.
- `prestart`, `pretest`, `prewatch` und `prebuild` rufen das Skript automatisch auf, sodass `npm start`, `npm test` und `npm run build` ohne manuelle Schritte funktionieren.
- Fehlen die Werte, startet die App im Einzelspielermodus; der Mehrspieler-Bildschirm erklärt die fehlende Konfiguration.
- GitHub Actions liest `vars.SUPABASE_URL` und `vars.SUPABASE_ANON_KEY`, baut mit `--base-href /agentic-engineering-webinar/` und veröffentlicht `dist/tres/browser` über `actions/deploy-pages`.

## Konsequenzen
- Positiv: Kein Schlüssel im Repository, ein Build für jede Umgebung, gleiche Schritte lokal und in CI.
- Positiv: Ohne Zugangswerte bleibt das Spiel im Einzelspielermodus voll funktionsfähig.
- Negativ: Direkte `ng build`/`ng serve`-Aufrufe ohne npm-Skripte scheitern an fehlenden generierten Dateien; die npm-Skripte sind der vorgesehene Weg.
- Negativ: Der Publishable Key ist im gebauten JavaScript sichtbar. Das ist bei Supabase so vorgesehen; geschützt wird über RLS, nicht über Geheimhaltung des Keys.
