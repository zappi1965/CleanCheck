# CleanCheck / ObjektCheck MVP — Stage 6 Technical Hardening Build

Produktionsnah vorbereiteter SaaS-MVP für **Proof of Service / Proof of Work** bei Reinigungsfirmen, Hausmeisterdiensten, Facility Services, Ferienwohnungsservices und Hausverwaltungen.

**Arbeitstitel:** CleanCheck / ObjektCheck. Vor echtem Launch ist eine Markenprüfung nötig.

## Kurzstand

Dieser Build ist nicht mehr nur ein statischer Klickdummy. Er enthält zusätzlich zum Stage-5-Kundennutzen-Sprint einen technischen Härtungs-Sprint, der Pflichtnachweise, Produktionsreife, Exporte, Snapshots und Integrationspunkte produktionsnäher macht:

- Landingpage, Login und rollenbasierte App-Bereiche
- gemeinsamen Demo-State für Mitarbeiter-, Kunden- und Adminbereich
- API-basierten Demo-/Supabase-Login
- Supabase-REST-Adapter
- echte Pilot-API-Routen für Leads, Einsätze, Mängel, Fotos und Berichte
- Storage-Upload-Route mit lokalem Fallback und Supabase-Storage-Vorbereitung
- echte QR-PNG-Route
- serverseitigen PDF-Download
- Supabase-SQL mit RLS, Storage-Buckets, Pilot-Views und Seed-Daten
- Health-Check unter `/api/setup/health`
- Browser-Kamera-QR-Scanner mit BarcodeDetector, manuellem Token und Demo-Fallback
- echte Signaturfläche per Canvas inklusive Upload-Fallback
- Sprachnotiz-Aufnahme per MediaRecorder inklusive Upload in `voice-notes`
- CRUD-Pilotoberflächen für Kunden, Objekte, Mitarbeiter, Checklisten und Einsatzplanung
- generische Admin-Resource-API `/api/admin/[resource]`
- Offline-Queue-Synchronisation über `/api/sync/queue`
- Notification-Log mit GET/POST
- Nachrichten-/Supportmodul mit API
- CSV-Importvorschau mit Spalten- und Fehlerprüfung

- Smart Setup Wizard: Objekt, Bereiche, Aufgaben, Fotopflichten und nächste Schritte in wenigen Minuten vorschlagen
- geführter Mitarbeiter-Einsatzmodus unter `/employee/guided/shift-today`
- Ausnahme-/Attention-Dashboard unter `/admin/attention` und `/admin/escalations`
- QR-Druckcenter mit Schild-PDF unter `/admin/qr-center` und `/api/qr-labels/[objectId]`
- Mängel-zu-Maßnahmen-Workflow mit Zusatzleistungs-Vorbereitung
- Auftraggeber-Aktionscenter unter `/customer/actions`
- regelbasierte Empfehlungen und Qualitäts-Insights unter `/admin/recommendations`
- Branchenprofile für Reinigung, Hausmeister, Ferienwohnung und Handwerk/Wartung
- Supabase-Erweiterungen für `setup_wizard_runs`, `attention_items`, `recommendations`, `defect_actions`, `extra_service_requests`, `qr_print_jobs`, `report_snapshots`, `customer_action_items` und `branch_profiles`

Der Build bleibt ohne externe Keys lokal lauffähig. Sobald Supabase-Keys gesetzt sind und `NEXT_PUBLIC_BACKEND_MODE=supabase-pilot` aktiv ist, lesen die Kern-APIs echte Supabase-Daten über Pilot-Views.


## Stage 6 — zusätzliche technische Härtung

Neu gegenüber Stage 5:

- zentrale Pflichtnachweis-/Proof-Regelengine in `lib/proof-rules.ts`
- Abschlussprüfung per API: `/api/pilot/validate-completion`
- Einsatzabschluss erzeugt zusätzlich einen unveränderbaren Report-Snapshot
- Abschluss kann per `PROOF_ENFORCEMENT_MODE=strict` produktiv blockieren, wenn Pflichtaufgaben, Pflichtfotos, Signatur, GPS oder Sync fehlen
- Adminseite `/admin/rules` zeigt die aktuelle Nachweisprüfung, Blocker und Aufgabenmatrix
- Adminseite `/admin/readiness` zeigt Produktionsreife-Checks für Supabase, Storage, Routenschutz, App-URL und Proof-Modus
- API `/api/setup/production-readiness` liefert die gleiche Checkliste maschinenlesbar
- Export-Center unter `/admin/export-center` mit CSV-Exporten über `/api/export/[resource]`
- Integrationshub unter `/admin/integrations` mit Event-/Webhook-Grundlage über `/api/webhooks/events`
- Defect-Action-API `/api/defect-actions` für Maßnahmen, Fristen und Zusatzleistungsprozesse
- Report-Snapshot-API `/api/reports/snapshots`
- Supabase-Pilot-SQL erweitert um `proof_rule_sets`, `proof_validation_runs`, `webhook_events`, `integration_connections` und `export_jobs`

Wichtige neue ENV:

```env
PROOF_ENFORCEMENT_MODE=soft
NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE=soft
```

Für echte Piloten:

```env
AUTH_GUARD=strict
PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_BACKEND_MODE=supabase-pilot
```


---

## Architekturentscheidung

Der Build nutzt **Next.js App Router + TypeScript + Tailwind CSS**.

Warum:

- eine Codebasis für SEO-Landingpage, Login, mobile Mitarbeiter-App und Desktop-Dashboards
- App Router passt sauber zu Rollenbereichen `/employee`, `/customer`, `/admin`, `/platform`
- Tailwind ermöglicht hellen SaaS-Look, Cards, große Touchflächen und schnelle Iteration
- Supabase/Postgres, Auth, Storage, PDF, Benachrichtigungen und KI-Provider sind modular anschließbar

---

## Lokaler Start

```bash
npm install
npm run dev
```

Dann öffnen:

```txt
http://localhost:3000
```

---

## Demo-Zugänge

Demo-Passwort für alle Rollen:

```txt
demo1234
```

| Rolle | E-Mail | Zielroute |
|---|---|---|
| Plattform-Admin | `platform@cleancheck.demo` | `/platform` |
| Reinigungsfirma-Admin | `admin@cleancheck.demo` | `/admin` |
| Objektleiter | `team@cleancheck.demo` | `/admin` |
| Mitarbeiter | `employee@cleancheck.demo` | `/employee` |
| Auftraggeber | `customer@cleancheck.demo` | `/customer` |
| Hausverwaltung | `property@cleancheck.demo` | `/customer` |

Der Login ruft `/api/auth/login` auf und setzt `cc_session`. Supabase-Login ist vorbereitet: Wenn kein `.demo`-Login genutzt wird und Supabase konfiguriert ist, versucht die Route einen Supabase-Auth-Passwort-Login und lädt Profil/Rolle aus `profiles` + `organization_members`.

Optionaler strikter Routenschutz:

```env
AUTH_GUARD=strict
```

---

## Wichtigster Demo-Flow

Zusätzlicher Mehrwert-Flow für Kundendemos:

```txt
/admin/smart-setup       -> Objekt in 5 Minuten vorbereiten
/admin/qr-center         -> QR-Schild als PDF erzeugen
/employee/guided/shift-today -> Mitarbeiter wird Aufgabe für Aufgabe geführt
/admin/attention         -> Objektleiter sieht nur Ausnahmen
/admin/defects           -> Mangel wird Maßnahme/Zusatzleistung
/customer/actions        -> Auftraggeber sieht offene Aktionen
/admin/recommendations   -> System schlägt nächste beste Aktion vor
```

Zusätzliche Stage-6-Prüfflows:

```txt
/admin/readiness       -> Produktionsreife prüfen
/admin/rules           -> Pflichtnachweis-Blocker prüfen
/admin/export-center   -> CSV-Exporte testen
/admin/integrations    -> Webhook/Event-Log testen
/employee/complete     -> Abschlussprüfung mit Soft-/Strict-Modus testen
```


1. `/login` öffnen
2. als Mitarbeiter `employee@cleancheck.demo` einloggen
3. `/employee/scan` öffnen
4. „Demo-QR simulieren“ klicken oder QR-Route nutzen: `/api/qr/obj-buero`
5. Einsatz starten
6. Aufgaben abhaken
7. unter `/employee/photos` Foto aufnehmen/hochladen oder Demo-Foto erzeugen
8. unter `/employee/defects/new` einen Mangel melden
9. optional unter `/employee/signature` Signatur speichern
10. unter `/employee/complete` Einsatz abschließen
11. Kunden-Dashboard zeigt Fortschritt, Fotos, Mängel, Bericht und Bewertung
12. Admin-Dashboard zeigt Einsatzstatus, Mängel, Speicher, Audit-Log und Berichtfreigabe
13. unter `/admin/reports` Bericht freigeben oder PDF herunterladen
14. unter `/admin/audit-log` Aktionen nachvollziehen

---

## Neue/erweiterte APIs in diesem Stand

### Auth

```txt
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/signup
POST /api/auth/reset-password
```

`signup` legt im Supabase-Pilot einen Auth-User, ein Profil, eine Organisation und eine `service_admin`-Mitgliedschaft an. Ohne Supabase-Service-Key antwortet die Route bewusst mit `501`.

### Setup/Health

```txt
GET /api/setup/health
```

Zeigt Env-Status, Backend-Modus, Supabase-Erreichbarkeit und konfigurierte Pilot-Hinweise.

### Demo-/Pilot-State

```txt
GET  /api/demo-state
POST /api/demo-state
```

Im Demo-Modus wird lokal in `.demo-db/demo-state.json` gespeichert. Im Supabase-Pilot-Modus liest `GET` aus echten Supabase-Views:

```txt
pilot_shifts
pilot_shift_tasks
pilot_defects
pilot_photos
pilot_reports
```

### Leads

```txt
GET   /api/leads
POST  /api/leads
PATCH /api/leads
```

Leads haben jetzt auch `organization_id` und `external_id`. Der frühere SQL-Konflikt wurde behoben: Die Tabelle `leads` besitzt nun das Feld, das die RLS-Policy erwartet.

### Kernmodule

```txt
GET/PATCH /api/pilot/shifts
GET/POST  /api/pilot/defects
GET/PATCH /api/pilot/reports
GET/POST  /api/pilot/photos
POST      /api/pilot/complete
```

Diese Routen schreiben im Supabase-Pilot in echte Tabellen und fallen lokal auf JSON/Demo-State zurück.

### Storage

```txt
POST /api/storage/upload
```

- lokal: speichert unter `public/demo-uploads/...`
- Supabase: lädt in Storage-Bucket hoch und erzeugt Datensätze in `storage_files` und `photos`

Vorgesehene Buckets:

```txt
photos
voice-notes
signatures
reports
```

### QR

```txt
GET /api/qr/[objectId]
```

Erzeugt echtes QR-PNG mit Link auf `/employee/scan?token=...`. Im Supabase-Modus wird das Objekt über `objects.external_id` oder UUID gesucht.

### PDF

```txt
GET /api/reports/[id]/pdf
```

Erzeugt einen echten `application/pdf`-Download aus dem aktuellen Pilot-State. Für später sollte der Renderer visuell hochwertiger werden.


### Stage-5 Mehrwert-APIs

```txt
POST /api/setup/smart
GET  /api/attention
GET  /api/recommendations
GET  /api/qr-labels/[objectId]
```

Diese Routen sind für Smart Setup, Ausnahme-Dashboard, Empfehlungen und QR-Druckcenter vorgesehen. Sie laufen lokal mit Demo-State und sind datenmodellseitig für Supabase vorbereitet.

### Stage-4 Zusatz-APIs

```txt
GET/POST/PATCH/DELETE /api/admin/[resource]
POST                  /api/sync/queue
GET/POST              /api/pilot/ratings
GET/POST              /api/messages
POST                  /api/import-preview
GET/POST              /api/notifications/send
```

Unterstützte Admin-Ressourcen:

```txt
customers
objects
employees
schedules
checklists
```

Die zugehörigen Admin-Seiten sind jetzt keine reinen Platzhalter mehr:

```txt
/admin/customers
/admin/objects
/admin/employees
/admin/schedules
/admin/checklists
/admin/notifications
/admin/messages
/admin/import-export
```

### Stage-4 Mitarbeiterfunktionen

- `/employee/scan`: echter Browser-Kamerazugriff mit `BarcodeDetector`, manueller Token-Eingabe und Demo-QR.
- `/employee/photos`: Kamera-/Dateiupload mit Supabase-Storage- oder Local-Fallback.
- `/employee/defects/new`: Mangelmeldung mit regelbasierter KI-Assistenz und echter Sprachnotizaufnahme.
- `/employee/signature`: Canvas-Signatur mit PNG-Upload in `signatures`.
- Offline-Queue: Aufgaben, Fotos, Mängel und Abschluss können im Demo-State vorgemerkt und über `/api/sync/queue` synchronisiert werden.

### Benachrichtigung/KI

```txt
POST /api/notifications/send
POST /api/ai/suggest-defect
```

Aktuell Adapter/Simulation. Provider wie Resend, Push, WhatsApp, SMS und OpenAI können dort angeschlossen werden.

---

## Stage-5 Kundennutzen-Funktionen

### Smart Setup

Der Smart Setup Wizard erzeugt aus Branche, Objekttyp, Frequenz und Nachweisniveau automatisch einen Vorschlag für Bereiche, Aufgaben, Fotopflichten, QR-Schritt und ersten Testlauf. Ziel: neue Kunden landen nicht in einem leeren Dashboard.

### Geführter Einsatzmodus

Der geführte Modus zeigt Reinigungskräften jeweils nur den nächsten Arbeitsschritt, öffnet den passenden Fotokontext und bietet Schnellmängel wie „Defekt“, „Fehlt“, „Nicht zugänglich“ oder „Zusatzleistung nötig“. Ziel: weniger Schulung, weniger vergessene Pflichtnachweise.

### Ausnahme-Dashboard

Das Attention-Dashboard bündelt nur Fälle, die Reaktion brauchen: Pflichtfoto fehlt, Bericht wartet auf Freigabe, kritischer Mangel offen, Sync-Fehler. Ziel: Objektleiter arbeiten Ausnahmen ab statt Tabellen zu durchsuchen.

### QR-Druckcenter

Das QR-Druckcenter erzeugt Objekt-QRs und ein Schild-PDF mit Hinweistext. Ziel: sofort nutzbares physisches Setup beim Kunden vor Ort.

### Mängel → Maßnahmen/Zusatzleistungen

Mängel werden nicht nur dokumentiert. Sie bekommen mögliche Folgeaktionen: Maßnahme zuweisen, Kunde informieren, Zusatzleistung vorbereiten, Erledigungsfoto verlangen. Ziel: weniger verlorene Kommunikation und potenzieller Zusatzumsatz.

### Auftraggeber-Aktionscenter

Kunden sehen konkrete offene Aktionen: Bericht prüfen, Mangel bestätigen, Rückfrage stellen, Zusatzleistung anfragen, Einsatz bewerten. Ziel: mehr Transparenz ohne Datendschungel.

### Empfehlungen und Qualitäts-Insights

Regelbasierte „nächste beste Aktionen“ zeigen, was verbessert werden sollte. Der Qualitäts-Score bleibt objekt-/prozessbezogen und wird nicht als Druckmittel gegen einzelne Mitarbeiter dargestellt.

---

## Supabase-Pilot aktivieren

1. Supabase-Projekt erstellen.
2. `.env.local` aus `.env.example` erstellen.
3. Werte setzen:

```env
NEXT_PUBLIC_BACKEND_MODE=supabase-pilot
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. SQL in dieser Reihenfolge ausführen:

```txt
database/schema.sql
database/supabase-pilot.sql
database/pilot-seed.sql
```

5. Health-Check öffnen:

```txt
/api/setup/health
```

6. QR testen:

```txt
/api/qr/obj-buero
```

7. Pilot-State testen:

```txt
/api/demo-state
/api/pilot/shifts
/api/pilot/defects
/api/pilot/reports
```

Wichtig: `SUPABASE_SERVICE_ROLE_KEY` darf nur serverseitig in `.env.local` liegen und nie in Client-Code.

---

## Supabase-SQL-Dateien

```txt
database/schema.sql
database/supabase-pilot.sql
database/pilot-seed.sql
```

### `schema.sql`

Grundmodell mit allen Kernentitäten:

- `organizations`, `profiles`, `organization_members`
- `customers`, `objects`, `object_areas`
- `checklists`, `checklist_tasks`, `schedules`, `assignments`
- `shifts`, `shift_tasks`, `checkins`, `qr_codes`
- `storage_files`, `photos`, `voice_notes`, `signatures`
- `defects`, `defect_comments`, `defect_status_history`
- `customer_ratings`, `reports`, `report_approvals`
- `notifications`, `notification_preferences`
- `audit_logs`, `ai_suggestions`
- `subscriptions`, `storage_usage`, `escalations`
- `messages`, `support_tickets`
- `leads`, `imports`, `exports`, `templates`, `settings`

### `supabase-pilot.sql`

Ergänzt:

- RLS-Funktionen und Policies
- `external_id`-Felder für Demo↔Supabase-Mapping
- `leads.organization_id`
- Storage-Buckets
- Indexe
- Pilot-Views `pilot_*`
- Public Lead Insert Policy

### `pilot-seed.sql`

Legt konsistente Pilotdaten an:

- SauberNord GmbH
- Demo-Profile und Rollen
- Büro Müller GmbH
- Objekt, Bereiche, Checkliste, Aufgaben
- heutiger Einsatz
- Shift Tasks
- QR-Code
- Mangel
- Fotos
- Bericht
- Leads

---

## Produkt-/Sicherheitsregeln

- GPS nur Check-in/Check-out, kein Dauertracking.
- Auftraggeber sehen nur freigegebene Fotos/Berichte.
- Mitarbeiter sehen keine internen Kundenbewertungen.
- Rollenbereiche sind UI-seitig getrennt; produktive Sicherheit muss über Supabase Auth + RLS getestet werden.
- Audit-Logs werden für wichtige Pilotaktionen geschrieben.
- KI ist nur Assistenz, nie automatische finale Entscheidung.
- Vor Livegang erforderlich: Impressum, Datenschutzerklärung, AV-Vertrag, TOMs, Löschkonzept, Arbeitnehmerdatenschutz-/Betriebsratsprüfung, Markenprüfung.

---

## Prüfstatus

Ausgeführt:

```bash
npm install
npm run typecheck
```

Ergebnis: **fehlerfrei**.

Empfohlene lokale Prüfung:

```bash
npm run dev
```

Routen:

```txt
/
/login
/employee
/employee/scan
/employee/signature
/employee/defects/new
/customer
/admin
/admin/reports
/admin/objects
/admin/customers
/admin/employees
/admin/schedules
/admin/checklists
/admin/notifications
/admin/messages
/admin/import-export
/api/demo-state
/api/setup/health
/api/leads
/api/admin/objects
/api/notifications/send
/api/messages
/api/qr/obj-buero
/api/reports/report-shift-today/pdf
```

`npm run build` kann in knappen Sandboxes beim Next.js-Schritt „Collecting page data“ ins Zeitlimit laufen. Für lokale MVP-Prüfung zuerst `npm run dev` nutzen.

---

## Was jetzt noch nicht final produktionsreif ist

1. Supabase-Projekt muss real erstellt und mit echten Auth-Usern getestet werden.
2. RLS muss mit echten Rollenfällen verifiziert werden.
3. Der Browser-Kamera-Scanner ist eingebaut; für maximale Geräteabdeckung sollte optional noch eine QR-Library als Fallback ergänzt werden.
4. PDF ist technisch echt, aber visuell noch einfach.
5. Datei-Freigabe/Löschung/Archivierung braucht noch vollständige UI.
6. Offline-Queue ist über API synchronisierbar, aber noch nicht robust mit IndexedDB/Konfliktlösung finalisiert.
7. E-Mail/Push/WhatsApp/SMS sind Adapter-ready und werden geloggt, aber noch nicht mit Providern verbunden.
8. KI ist API-seitig vorbereitet/simuliert, aber noch nicht mit echtem KI-Provider verbunden.
9. Billing ist Datenmodell/UI-Vorbereitung, noch keine Stripe-/Mollie-Zahlung.
10. Es fehlen automatisierte E2E- und RLS-Rechte-Tests.

---

## Nächster sinnvoller Sprint

1. echtes Supabase-Projekt anlegen
2. SQL ausführen und `/api/setup/health` prüfen
3. Supabase Auth User anlegen oder `/api/auth/signup` testen
4. RLS-Testmatrix bauen: Mitarbeiter, Kunde, Admin, Plattform-Admin
5. RLS-Testmatrix automatisieren
6. PDF-Bericht visuell auf Angebots-/Kunden-Niveau bringen
7. optional QR-Library-Fallback ergänzen, falls BarcodeDetector auf Zielgeräten nicht reicht
8. ersten Pilotkunden mit 1–3 Objekten testen

---

# Stage 7 – Production-Readiness Hardening

Dieser Build härtet CleanCheck codeseitig weiter in Richtung produktionsreifer Pilot. MMOS-/MecklenburgMarketing-Integration wurde bewusst nicht umgesetzt.

## Neu in Stage 7

- hartere Trennung von Demo- und Supabase-Modus über `DEMO_FALLBACK=disabled`
- Runtime-Konfiguration in `lib/runtime-mode.ts`
- API-Security-Helfer mit Session-, Rollen- und Permission-Guards in `lib/api-security.ts`
- Zod-Validierung für Leads, Mängel, Ratings, Smart Setup und Einsatzabschluss
- Lead-API validiert Datenschutz-Zustimmung und kann Admin per E-Mail informieren
- Upload-API prüft Bucket, Dateityp und Größenlimit
- Produktivmodus blockiert lokale Upload-Fallbacks, wenn Supabase Pflicht ist
- Notification-API nutzt E-Mail-Adapter, wenn `RESEND_API_KEY` gesetzt ist
- neuer E-Mail-Adapter in `lib/email.ts`
- Report-Snapshot-API schreibt optional nach Supabase
- HTML-Report-Ansicht unter `/api/reports/[id]/html`
- RLS-Testplan unter `/api/setup/rls-test`
- Admin-Seite `/admin/security-matrix`
- QR-Scan-Event-Logging unter `/api/qr/scan-event`
- PWA-Grundlage: `manifest.webmanifest`, `sw.js`, Offline-Seite `/offline`
- zusätzliche SQL-Migration `database/production-hardening.sql`

## Supabase-Ausführungsreihenfolge

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
```

## Empfohlene Produktiv-ENV für Pilot

```env
NEXT_PUBLIC_BACKEND_MODE=supabase-pilot
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=https://deine-cleancheck-app.example
AUTH_GUARD=strict
PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE=strict
DEMO_FALLBACK=disabled
RLS_TEST_MODE=strict
MAX_UPLOAD_MB=12
RESEND_API_KEY=...
EMAIL_FROM="CleanCheck <noreply@example.de>"
LEAD_NOTIFY_EMAIL=...
REPORT_NOTIFY_EMAIL=...
```

## Neue technische Prüf-Routen

```txt
/api/setup/production-readiness
/api/setup/rls-test
/api/auth/me
/api/reports/report-shift-today/html
/api/email/send
/api/qr/scan-event
```

## Produktionshinweis

Codeseitig ist der Pilot jetzt deutlich härter getrennt: Im Supabase-Modus mit deaktiviertem Demo-Fallback dürfen Supabase-/Storage-/RLS-Fehler nicht mehr still auf lokale Demo-Daten zurückfallen. Die finale Abnahme braucht trotzdem ein echtes Supabase-Projekt, echte Auth-Nutzer je Rolle, Storage-Buckets, Provider-Secrets und einen Deployment-Test.

## Stage 9 — Premium UI/UX Polish

Dieser Build ergänzt einen zweiten visuellen Polish-Pass ohne MMOS-Integration.

Neu/verfeinert:

- hochwertigere globale Designbasis mit weicheren Gradients, präziseren Shadows, besseren Focus States und Premium-Card-Flächen
- realistischere Smartphone-Rahmen mit Dynamic Island, Side Buttons, Home Indicator und App-Canvas
- zusätzliche BrowserFrame-Komponente für professionelle Dashboard-/Produkt-Mockups
- Login-Screen neu poliert: klare Rollenwahl, stärkere visuelle Hierarchie, Premium-Panel und bessere Demo/Supabase-Umschaltung
- Mitarbeiter-App weiter mobil optimiert: bessere Mobile-Shell, griffigere Einsatzkarten, Bottom Navigation, mehr Touch-Komfort
- Landingpage-Hero und mobile Produktvisuals weiter aufgewertet
- Dashboard-Shell verbessert: bessere Desktop-Header, kompaktere mobile Scroll-Navigation und hochwertigere Sidebar

Validierung:

```bash
npm install
npm run typecheck
```

`npm run typecheck` wurde für diesen Build erfolgreich ausgeführt.

Hinweis zu Mockups:
Die vorhandenen Mockups liegen weiterhin im Ordner `mockups/`. Die Codebasis enthält die aktualisierten PhoneFrame-/UI-Komponenten; Screenshots können lokal über den Dev-Server neu erzeugt werden.

## Stage 10 – Production Core & Vor-Ort-Unterschrift

Dieser Stand erweitert den Stage-9-Premium-UI-Build um technische Produktionskern-Funktionen ohne MMOS-Integration.

### Neu codeseitig ergänzt

- Production-Core-SQL-Migration: `database/production-core.sql`
- Signaturen werden jetzt als echte **Vor-Ort-Unterschrift auf dem Gerät** unterstützt:
  - Canvas-Signatur mit Finger/Stift auf Smartphone/Tablet
  - Name der unterschreibenden Person
  - Rolle: Mitarbeiter, Auftraggeber, Objektleiter, Dienstleister-Admin, Hausverwaltung
  - Bestätigungstext / Consent
  - Gerätedaten-Hinweis
  - optionaler Standortstatus
  - Upload über `signatures`-Bucket
  - Persistenz über `/api/signatures`
  - Report-/Snapshot-/Audit-Zuordnung
- Neue Core-APIs für produktionsnahe Flows:
  - `GET /api/core/shifts`
  - `POST /api/core/shifts/[id]/check-in`
  - `PATCH /api/core/shifts/[id]/tasks/[taskId]`
  - `POST /api/core/shifts/[id]/check-out`
  - `GET/POST /api/signatures`
- Report-HTML zeigt Vor-Ort-Unterschrift inkl. Bild/Metadaten an.
- Report-Snapshot enthält Signaturdaten als unveränderbaren Nachweisbestandteil.
- Production-Readiness-Check enthält Core-APIs und Vor-Ort-Unterschrift.
- Supabase User REST Helper vorbereitet (`supabaseUserRest`) für spätere JWT-/RLS-Verifikation gegen echte Nutzer-Sessions.

### SQL-Reihenfolge

In Supabase in dieser Reihenfolge ausführen:

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
5. database/production-core.sql
```

### Produktiver Zielmodus

```env
NEXT_PUBLIC_BACKEND_MODE=supabase-pilot
AUTH_GUARD=strict
DEMO_FALLBACK=disabled
REQUIRE_SUPABASE=true
PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE=strict
```

### Neue Vor-Ort-Unterschrift testen

```txt
/employee/signature
```

Die Unterschrift ist nicht nur eine „digitale Bestätigung“, sondern eine echte Touch-/Stift-Unterschrift auf dem aktuellen Gerät. Sie wird als Bild gespeichert, mit Metadaten versehen und dem Einsatzbericht zugeordnet.

## Stage 11 – Production Readiness, DSGVO-Härtung, Tests & Event-System

Dieser Stand ergänzt den Production-Core um zusätzliche technische Härtung in Richtung pilotfähige SaaS. Ziel ist eine klare Trennung zwischen Demo und Produktivbetrieb sowie bessere Nachweis-, Datenschutz- und Testfähigkeit.

### Neu in Stage 11

- Zentrales Domain-Event-System in `lib/domain-events.ts` und `/api/events/emit`.
- Events für Check-in, Aufgabenstatus, Check-out, Uploads, Signaturen, Report-Snapshots, Report-Zustellung und RLS-Testläufe.
- Upload-Pipeline in `lib/upload-pipeline.ts` mit SHA-256-Hash, Derivative-Plan, Datenschutz-Metadaten und Retention-Kategorie.
- Signaturen enthalten jetzt zusätzlich Signatur-Hash, Report-/Snapshot-Zuordnung und Event-Protokoll.
- Datenschutz- und Aufbewahrungsmodul in `lib/data-protection.ts`.
- Adminseite `/admin/data-protection` für Retention, Löschanfragen und Export-vor-Löschung.
- Adminseite `/admin/test-center` für Production Audit, RLS-Testmatrix und Domain-Event-Log.
- Report Delivery Log unter `/api/reports/delivery`.
- Report Download Log unter `/api/reports/download-log`.
- RLS-Testmatrix in `lib/rls-test-matrix.ts` und erweiterter `/api/setup/rls-test`.
- Production Audit unter `/api/setup/production-audit`.
- Neue SQL-Migration `database/production-readiness.sql`.
- Node-Test-Suite für Proof-Regeln, Upload-Pipeline, RLS-Matrix und kritische Dateien.
- GitHub Actions CI-Vorbereitung unter `.github/workflows/ci.yml`.

### Erweiterte SQL-Reihenfolge

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
5. database/production-core.sql
6. database/production-readiness.sql
```

### Neue Prüfkommandos

```bash
npm run typecheck
npm test
npm run smoke:production
npm run build
```

### DSGVO-/Datenschutz-Hinweise

Codeseitig vorbereitet sind Datenminimierung, rollenbasierte Sichtbarkeit, GPS nur beim Check-in/Check-out, Audit-/Event-Protokollierung, Löschanfragen, getrennte Aufbewahrungsfristen für Fotos, Sprachnotizen, Signaturen und Berichte sowie Export-vor-Löschung. Vor Livegang sind weiterhin eine juristische Prüfung, AV-Vertrag, TOMs, Datenschutzerklärung, Impressum, Löschkonzept, Arbeitnehmerdatenschutz-/Betriebsratsprüfung und Markenprüfung erforderlich.

### Ehrlicher Produktionsstatus

Der Code ist deutlich produktionsnäher. Eine echte 99%-Abnahme ist aber erst möglich, wenn Supabase, Storage, Auth-User je Rolle, RLS mit echten JWTs, E-Mail-Provider und Deployment live verbunden und geprüft wurden.

## Stage 14: Railway Deploy Fix

Dieser Stand ist weiterhin ein Fullbuild. Zusätzlich zu den Vercel-Fixes enthält er Railway/Nixpacks-Konfiguration:

- `railway.json` mit Nixpacks-Builder, Build Command und Railway-Startcommand
- `nixpacks.toml` mit Node 20, `npm ci --no-audit --no-fund`, Build und Start
- `Procfile` als Fallback für Web-Prozess
- `package.json` Script `start:railway` nutzt Railway `$PORT`

Railway Env Vars mindestens:

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://deine-railway-domain.up.railway.app
NEXT_PUBLIC_BACKEND_MODE=supabase-pilot
DEMO_FALLBACK=disabled
AUTH_GUARD=strict
PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
WEBHOOK_SIGNING_SECRET=...
```

Wenn Railway trotzdem fehlschlägt, bitte die Logs ab der ersten Zeile nach `Nixpacks build` bzw. `npm run build` schicken. Vercel-Installfehler und Railway-Buildfehler können unterschiedliche Ursachen haben.

## Stage 15: Vercel/Railway Node 24 deployment fix

This fullbuild includes deployment hardening for Vercel and Railway:

- Node.js is pinned to `24.x` in `package.json`.
- The npm package-manager pin was removed to avoid hosted-builder npm/Corepack conflicts.
- `.npmrc` and provider install commands explicitly use `https://registry.npmjs.org/`.
- `package-lock.json` tarball URLs were normalized to the public npm registry.
- Vercel uses `npm ci --registry=https://registry.npmjs.org/ --no-audit --no-fund --prefer-online`.
- Railway/Nixpacks uses `nodejs_24` and the same install command.
- `next start` binds to `${PORT:-3000}` for Railway.

If Vercel still says "No Next.js version detected", check that the Vercel Root Directory is the repository root and trigger "Redeploy without Build Cache".

## Stage 16 – Next.js Suspense Build Fix

Dieser Fullbuild behebt den Vercel-Fehler auf `/employee/scan`:

```txt
useSearchParams() should be wrapped in a suspense boundary
```

Die Scan-Seite rendert `QrScannerDemo` jetzt innerhalb einer React `Suspense` Boundary. Damit kann Next.js die Seite im Production Build korrekt prerendern bzw. den Client-Anteil sauber auslagern.





## Stage 19 – QoL, Workflows und technische Betriebsreife

Neue Kernbereiche:

- `/admin/day` – Tagesleitstand mit Sofortaufgaben, Favoriten, Weiterarbeiten und Eskalationsregeln
- `/admin/search` – globale Suche über Objekte, Kunden, Berichte, Mängel, Leads und Module
- `/admin/workflows` – Mangel → Aktion → Angebot, E2E-Hauptflow und Wiederholungsregeln
- `/admin/technical-ops` – Healthcheck, Idempotency, Background Jobs, API-Fehlerstruktur, Security/Observability
- `/admin/privacy-center` – Datenschutz-Center mit Export-/Löschassistent und Retention-Übersicht
- `/admin/plan-limits` – technische Vorbereitung für Starter/Growth/Premium-Limits
- `/customer/monthly` – vertriebliche Monatsübersicht für Auftraggeber
- `/api/health/deployment` – Deployment-Healthcheck für ENV-/Provider-Status

Neue SQL-Reihenfolge:

1. `database/schema.sql`
2. `database/supabase-pilot.sql`
3. `database/pilot-seed.sql`
4. `database/production-hardening.sql`
5. `database/production-core.sql`
6. `database/production-readiness.sql`
7. `database/production-qol-workflows.sql`

Neue Scripts:

```bash
npm run e2e:main-flow
npm run audit:buttons
```


## Stage 20 – Live Ops / Pilotfähigkeit

Neu in Stage 20:

- Live-Modus-Härtung mit Demo/Pilot/Live-Gates
- Go-Live-Onboarding bis zum ersten Testeinsatz
- Mitarbeiter einladen, Sprache/Rolle setzen und Objektzugriff vorbereiten
- Checklisten-Builder mit Sortierung, Pflichtfoto- und Kommentarregeln
- QR Pro: Objekt-/Raum-QR, Deaktivierung, Druckbogen-Vorbereitung
- Berichtsvorlagen, Branding und Monatsbericht-Entwurf
- Mangel → Angebot Workflow für Zusatzleistungen
- Material-/Verbrauchsmanagement
- filterbarer Audit-Trail
- Plattform-Cockpit für Mandanten, Speicher, Support und MRR
- Billing-/Planlimits und White-Label-Konfiguration

Neue Routen:

```txt
/admin/live-mode
/admin/go-live
/admin/employee-access
/admin/checklist-builder
/admin/qr-pro
/admin/report-templates
/admin/defect-offers
/admin/materials
/admin/audit-trail
/admin/white-label
/platform/cockpit
```

Neue APIs:

```txt
/api/live-mode/status
/api/employees/invite
/api/access/assign
/api/reports/templates
/api/reports/monthly
/api/defects/quote
/api/materials
/api/onboarding/progress
```

SQL-Reihenfolge jetzt:

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
5. database/production-core.sql
6. database/production-readiness.sql
7. database/production-qol-workflows.sql
8. database/production-live-ops.sql
```

## Stage 21 – Apple Motion & Landing Experience

Stage 21 verbessert die wahrgenommene Produktqualität der öffentlichen Landingpage:

- Apple-artige Einblendungen beim Scrollen
- Scroll-Progress-Bar
- animierte KPI-Zähler
- schwebendes Hero-Smartphone
- realistischeres Phone-Visual
- Story-Flow statt statischer Kartenwand
- Tilt-/Glow-Effekte auf Premium-Cards
- bessere mobile Landingpage-Proportionen
- `prefers-reduced-motion` wird respektiert

Neue Hauptdatei:

```txt
components/motion.tsx
```

## Stage 22 — Produktpolish, Conversion und Workflow-Qualität

Dieser Fullbuild erweitert Stage 21 um stärkere Landingpage-Conversion, klarere mobile Mitarbeiterführung, ein vertrieblicheres Kundenportal und härtere Live-Modus-Gates.

### Neue/erweiterte Bereiche

- Landingpage mit Proof Strip, Vorher/Nachher, Produktansichten, Pilotpaket und Einwandbehandlung
- Mitarbeiter-App mit „Was muss ich jetzt tun?“-Karte und klareren Primäraktionen
- Admin-Tagesleitstand mit Prioritätspanel: Risiken vor Verwaltung
- Kundenportal mit „Dafür bezahlen Sie“-Nutzenblock
- Strict Live Check: `/api/live-mode/strict-check`

### Neue Dateien

```txt
components/conversion-sections.tsx
lib/production-gates.ts
app/api/live-mode/strict-check/route.ts
scripts/e2e-product-polish.mjs
```

### Neue Prüfung

```bash
npm run e2e:product-polish
```

## Stage 23 – Pilot Experience & Produktreife

Stage 23 macht CleanCheck stärker pilotfähig und verkaufsnah:

- `/admin/pilot` zeigt Fortschritt, offene Pilotpunkte, Zeitplan und Entscheidungskriterien.
- `/admin/onboarding-wizard` führt neue Betriebe Schritt für Schritt bis zum ersten Testeinsatz.
- `/admin/feedback` und `/customer/feedback` sammeln Bugs, Ablaufprobleme und Ideen direkt im Produkt.
- `/admin/form-states` dokumentiert das einheitliche Muster für Speichern, Validierung, Fehler, Empty States und Zurücksetzen.
- Die Landingpage enthält eine zusätzliche Produktansicht mit echten App-/Dashboard-Flows.
- `/api/feedback` und `/api/pilot/status` sind als Pilot-/Demo-APIs vorbereitet.

Zusätzliche Prüfung:

```bash
npm run e2e:browser-pilot
```

Aktuelle SQL-Reihenfolge:

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
5. database/production-core.sql
6. database/production-readiness.sql
7. database/production-qol-workflows.sql
8. database/production-live-ops.sql
9. database/production-pilot-experience.sql
```

## Stage 24 – Final Polish & Operating Model

Stage 24 ist kein weiteres Featurepaket, sondern eine Bedienbarkeits- und Betriebsreife-Schicht.

Neue Bereiche:

- `/admin/launch-room` – gefuehrte Startzentrale: Was ist heute zu tun?
- `/admin/ux-review` – optische und funktionale UX-Pruefung.
- `/admin/release-notes` – sichtbarer Buildstand und Changelog.
- `/admin/continuous-improvement` – bekannte Restthemen und naechster sinnvoller Schritt.
- `/api/ux-audit` – maschinenlesbarer UX-/Readiness-Status.
- `/api/release-notes` – maschinenlesbare Release Notes.

Neue SQL-Datei:

```txt
10. database/production-final-polish.sql
```

Vollstaendige SQL-Reihenfolge:

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
5. database/production-core.sql
6. database/production-readiness.sql
7. database/production-qol-workflows.sql
8. database/production-live-ops.sql
9. database/production-pilot-experience.sql
10. database/production-final-polish.sql
```

Neue Pruefung:

```bash
npm run e2e:final-polish
```

### Stage 25: Analytics & Heatmap

CleanCheck enthält jetzt eine DSGVO-schonende First-Party-Produktanalyse:

- Seitenaufrufe und durchschnittliche Verweildauer
- Button- und Link-Klicks ohne Formularinhalte
- aggregierte Klick-Heatmap pro Route
- Scrolltiefe
- Workflow-Funnel für Pilot und Hauptprozesse
- Admin-Seite `/admin/analytics`
- Plattform-Seite `/platform/analytics`
- APIs `/api/analytics/events`, `/api/analytics/summary`, `/api/analytics/heatmap`

Wichtig: Keine Session-Replays, keine Screenshots, keine Formularinhalte. Für die öffentliche Landingpage sollte Tracking erst nach Consent aktiviert werden; im eingeloggten Produktbereich muss die Produktanalyse transparent im Datenschutz-/AV-Kontext beschrieben werden.

Neue SQL-Reihenfolge mit Analytics:

```txt
1. database/schema.sql
2. database/supabase-pilot.sql
3. database/pilot-seed.sql
4. database/production-hardening.sql
5. database/production-core.sql
6. database/production-readiness.sql
7. database/production-qol-workflows.sql
8. database/production-live-ops.sql
9. database/production-pilot-experience.sql
10. database/production-final-polish.sql
11. database/production-analytics.sql
```

---

## V2.1 – Production Pilot, UI/UX & Security Hardening

Der aktuelle Stand erweitert die modulare V2-Plattform um einen Production-Readiness-Sprint:

- vollständig responsive App-Shell mit mobiler Bottom-Navigation und Navigationssuche
- geführtes Go-live-Onboarding und branchenspezifische Pilotpakete
- verbesserte mobile Prüf-, Upload-, Offline- und Abschlussabläufe
- signierte Sessions und standardmäßig geschützte UI-/API-Routen
- organisations- und rollenbezogene Fachendpunkte
- private, validierte Uploads und geschützte Dateiauslieferung
- idempotente Offline-Synchronisation
- einsatzbezogene Aufgaben- und Nachweisstände
- neue RLS-/Storage-Härtung unter `database/migrations/20260714_production_pilot_hardening.sql`
- 19 automatisierte Unit-, Security- und Datenbankstrukturtests
- wiederholbarer Rollen-/Mandanten-Smoke-Test

Vollständige Hinweise, Testmatrix, Migrationsreihenfolge und bekannte Einschränkungen:

- `PRODUCTION_PILOT_V2_1.md`
- `CHANGELOG_V2_1.md`

Empfohlene Abschlussprüfung:

```bash
npm ci
npm run verify
npm run smoke:security
npm run build
```
