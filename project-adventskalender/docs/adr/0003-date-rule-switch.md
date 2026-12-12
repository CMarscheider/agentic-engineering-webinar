# 0003 - Datumsregel abschaltbar

## Status
Akzeptiert

## Kontext
Spec 3 hatte entschieden, die Datums-Regel immer aktiv zu lassen und auf den im Plan genannten Schalter `DATE_LOCK_ENABLED` zu verzichten. Der Nutzer möchte die Regel nun wieder ausschalten können, um den Kalender unabhängig vom Datum durchzuspielen.

Optionen:
- Code-Konstante `DATE_LOCK_ENABLED`, die vor dem Start geändert werden muss
- Sichtbarer Schalter in der Oberfläche, gespeichert im Browser (gewählt)
- Zusätzlich ein URL-Parameter als Entwickler-Abkürzung

## Entscheidung
- Im Kopfbereich gibt es eine Checkbox „Datumsregel aktiv", standardmäßig eingeschaltet.
- Die Einstellung liegt unter `adventskalender.datelock` (`on`/`off`) im selben Speicher wie der Fortschritt; unbekannte Werte fallen auf „an" zurück. Ohne nutzbaren Speicher gilt sie nur für die Sitzung.
- `availableUpTo(today, dateLockEnabled)` liefert bei ausgeschalteter Regel alle 24 Türchen.
- Die sequenzielle Freischaltung bleibt unverändert: Auch ohne Datums-Regel öffnet sich Türchen N+1 erst nach Türchen N.
- Die Einstellung wird zwischen offenen Tabs abgeglichen. „Fortschritt zurücksetzen" setzt sie nicht zurück.
- Kein URL-Parameter (YAGNI).

## Konsequenzen
- Positiv: Der Kalender lässt sich auch außerhalb des Dezembers und über den 24. hinaus vollständig testen und spielen; die Entscheidung ist zur Laufzeit sichtbar und umkehrbar.
- Negativ: Wer die Regel ausschaltet, umgeht die bewusste Tagesstaffelung. Für einen privaten Workshop-Kalender ist das vertretbar.
- Die Logik bleibt testbar, weil die Regel als Parameter in `availableUpTo` steckt und nicht global aus dem Browser gelesen wird.
