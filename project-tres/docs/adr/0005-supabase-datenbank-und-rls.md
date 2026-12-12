# 0005 - Supabase-Datenbank als gemeinsamer Spielzustand mit RLS

## Status
Akzeptiert

## Kontext
Ohne eigenen Server muss ein Browser-Client den Spielzustand zwischen Geräten verteilen. Die Spec (Spec 6) legt fest, dass der Zustand in einer Supabase-Datenbank liegt, anonyme Anmeldung genutzt wird und fremde Hände über Row Level Security verborgen bleiben. Zur Wahl standen eine offene Tabelle (jede:r mit Projekt-URL und anon key könnte alle Hände lesen) und eine Variante, in der nur öffentliche Tischdaten in der Datenbank liegen und Hände über geheime Broadcast-Kanäle laufen.

## Entscheidung
- Tabellen: `rooms` (Code, Host, Status, Heartbeat, öffentlicher Zustand, Version), `players` (Sitz, Art, Handanzahl, `auto_play`, `last_seen_at`), `hands` (private Handkarten), `host_states` (vollständiger Zustand, nur für den Host lesbar), `moves` (Zug-Anfragen der Gäste).
- Anmeldung über `signInAnonymously()`; Supabase vergibt eine stabile `auth.uid()` pro Browser-Sitzung. Die Sitzung wird im Browser gespeichert und dient auch dem Wiederbeitritt.
- RLS: `hands` sind für die Eigentümer:in und den aktuellen Host lesbar; `host_states`, `moves` und Schreibzugriffe nur für den Host. Schreibende Aktionen laufen ausschließlich über `security definer`-Funktionen, die `auth.uid()` und den Host-Status prüfen.
- Realtime (`postgres_changes`) liefert nur Zeilen, die die Policies erlauben; Gäste erhalten ihre eigene Hand, der Host alle.
- Räume werden beim Beenden gelöscht (Cascade). Verwaiste Räume bleiben bis zur manuellen Entfernung.

## Konsequenzen
- Positiv: Fremde Hände bleiben geheim, ohne eigene Serverlogik; Identität und Wiederbeitritt lösen sich mit der anonymen Sitzung; der Datenzustand ist nach einem Host-Absturz wiederherstellbar.
- Positiv: Die Regeln bleiben im bestehenden TypeScript-Code; die Datenbank ist nur Speicher und Transport.
- Negativ: „Allow anonymous sign-ins" muss im Supabase-Dashboard aktiviert werden. Der Host kann alle Hände lesen (Vertrauensperson); das ist der bewusste Preis ohne Server.
- Negativ: Der Code wird durch RLS-Policies und RPC-Funktionen komplexer; Fehler in Policies sind sicherheitsrelevant und brauchen Tests.
- Missbrauchsgrenzen (Spam von Räumen durch anonyme Nutzer:innen) werden in diesem Epic nicht gesondert behandelt.
