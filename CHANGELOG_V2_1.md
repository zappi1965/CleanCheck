# Changelog – V2.1 Production Pilot

## Added

- responsive Navigation mit mobilem Drawer, Bottom-Navigation und Suche
- geführtes Production-Onboarding und Pilotpakete
- globale Toast-, Online-/Offline- und Synchronisationsanzeigen
- persistente Modul-, Ressourcen-, Vorlagen- und Maßnahmenansichten
- wiederholbarer Security-Smoke-Test
- neue Hardening-Migration mit erweiterten RLS- und Storage-Policies
- Security- und Abuse-Regressionstests

## Changed

- Sessions sind signiert und zeitlich begrenzt
- interne API- und UI-Routen sind standardmäßig geschützt
- Supabase-Nutzerzugriffe verwenden das Benutzer-JWT und RLS
- Aufgabenstände, Pflichtfotos und Berichtsnachweise sind einsatzbezogen
- Offline-Aktionen werden einzeln und idempotent synchronisiert
- Uploads sind privat, größenbegrenzt und anhand ihrer Dateisignatur geprüft
- Berichte, QR-Codes und Ressourcen liefern bei ungültigen IDs keinen Ersatzdatensatz mehr
- Admin-CRUD, Exporte, Analytics und Diagnoseendpunkte sind rollen- und mandantenbezogen
- CSV-Ausgaben neutralisieren potenzielle Formeln

## Fixed

- Rollen- und Mandanteneskalation über manipulierbare Sessiondaten
- IDOR bei Einsatz-, Task-, Bericht-, Foto- und Signaturendpunkten
- Pfadmanipulation und Fake-MIME-Uploads
- Service-Role-Bypass normaler Nutzerzugriffe
- öffentliche PWA-Caches für geschützte Inhalte
- Schein-Erfolg bei fehlgeschlagenen Uploads oder Abschlüssen
- globale Aufgabenabschlüsse über mehrere Einsätze
- fehlerhafte Signaturfelder im Supabase-Schema
- Demo-UUIDs in produktiven Pilotpfaden
- offene Redirects und zu detaillierte Auth-Fehlermeldungen
- unklare mobile Navigation und zu kleine Touch-Ziele
