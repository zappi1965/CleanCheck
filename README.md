# CleanCheck / ObjektCheck MVP

Ein produktionsnah vorbereiteter SaaS-MVP-Prototyp für Qualitäts- und Objektkontrollberichte in Reinigungsfirmen, Hausmeisterdiensten, Facility Services, Ferienwohnungsservices und Hausverwaltungen.

**Arbeitstitel:** CleanCheck / ObjektCheck. Vor echtem Launch ist eine Markenprüfung nötig.

## Technische Architekturentscheidung

Ich habe ein neues **Next.js App-Router Projekt mit TypeScript und Tailwind CSS** erstellt. Die Wahl ist sinnvoll für dieses MVP, weil:

- Landingpage und App-Routen in einem Projekt sauber zusammenliegen.
- Mobile Mitarbeiter-App, Desktop-Dashboards und SEO-Landingpage parallel abbildbar sind.
- Rollenbasierte Routen einfach vorbereitet werden können.
- Supabase/Postgres, Auth, Storage, Edge Functions, PDF-Erzeugung, Stripe/Mollie und KI-Provider später gut integrierbar sind.
- Tailwind ermöglicht den gewünschten hellen, hochwertigen SaaS-Look ohne schweres Admin-Template.

Der aktuelle Stand nutzt Demo-Daten und `localStorage` für Leads, ist aber so strukturiert, dass API-Routen/Supabase später angeschlossen werden können.

## Start lokal

```bash
npm install
npm run dev
```

Dann öffnen:

```bash
http://localhost:3000
```

## Wichtige Routen

### Öffentlich

- `/` Landingpage
- `/login` rollenbasierter Demo-Login
- `/demo` Demo-Auswahl
- `/contact` Leadformular
- `/privacy` Datenschutz-Hinweise
- `/imprint` Impressum-Platzhalter

### Mitarbeiter

- `/employee`
- `/employee/scan`
- `/employee/object-check/shift-today`
- `/employee/photos`
- `/employee/defects/new`
- `/employee/signature`
- `/employee/complete`

### Kunde / Auftraggeber

- `/customer`
- `/customer/objects`
- `/customer/shifts`
- `/customer/defects`
- `/customer/reports`
- `/customer/messages`
- `/customer/settings`

### Admin / Reinigungsfirma

- `/admin`
- `/admin/onboarding`
- `/admin/customers`
- `/admin/objects`
- `/admin/checklists`
- `/admin/schedules`
- `/admin/employees`
- `/admin/defects`
- `/admin/reports`
- `/admin/leads`
- `/admin/storage`
- `/admin/escalations`
- `/admin/templates`
- `/admin/messages`
- `/admin/import-export`
- `/admin/billing`
- `/admin/settings`

### Plattform-Admin

- `/platform`
- `/platform/organizations`
- `/platform/users`
- `/platform/plans`
- `/platform/support`
- `/platform/settings`
- `/platform/leads`
- `/platform/audit-log`

## Demo-Zugänge

Demo-Passwort für alle: `demo1234`

| Rolle | E-Mail | Zielroute |
|---|---|---|
| Plattform-Admin | `platform@cleancheck.demo` | `/platform` |
| Reinigungsfirma-Admin | `admin@cleancheck.demo` | `/admin` |
| Objektleiter | `team@cleancheck.demo` | `/admin` |
| Mitarbeiter | `employee@cleancheck.demo` | `/employee` |
| Auftraggeber | `customer@cleancheck.demo` | `/customer` |
| Hausverwaltung | `property@cleancheck.demo` | `/customer` |

## Umgesetzter MVP-Schnitt

- Hochwertige öffentliche Landingpage mit Hero, Problem/Lösung, Funktionen, Zielgruppen, Mitarbeiter-App, Kunden-Dashboard, KI, Datenschutz, Pricing, FAQ, Leadformular und Footer.
- Rollenbasierter Demo-Login.
- Mobile Mitarbeiter-App mit heutigen Einsätzen, QR-Fallback, ObjektCheck-Screen, Checkliste, Fotodokumentation, Mangelmeldung, Signatur und Abschluss.
- Kunden-Dashboard mit KPIs, letztem Einsatz, Checkliste, Fotodokumentation, Mängeln, Aktivitäten, Berichten, Qualitätsverlauf und interner Bewertung.
- Admin-Dashboard mit Onboarding, Planlimits, Speicher, Benachrichtigungskanälen, Datenschutzoptionen, Leads, Mängeln und Demo-Daten.
- Plattform-Dashboard für Mandanten, Pläne, Leads, Support und Systemfeatures.
- Leadformular speichert Leads im Browser-`localStorage`; `/admin/leads` liest und bearbeitet diese Leads.
- Datenmodell als `database/schema.sql` mit Multi-Tenancy, Rollen, RLS-Vorbereitung und allen Kernentitäten.
- i18n-Struktur für Deutsch, Englisch, Polnisch, Russisch und Ukrainisch vorbereitet.
- KI-Assistenz-Service vorbereitet, ohne automatische kritische Entscheidungen.
- Offline-/Sync-Queue strukturell vorbereitet.
- PDF-Bericht als HTML-Generator vorbereitet; echte PDF-Generierung kann serverseitig ergänzt werden.

## Datenmodell

Siehe `database/schema.sql`.

Enthalten sind unter anderem:

- `organizations`
- `profiles`
- `organization_members`
- `roles`
- `permissions`
- `customers`
- `objects`
- `object_areas`
- `checklists`
- `checklist_tasks`
- `schedules`
- `assignments`
- `shifts`
- `shift_tasks`
- `qr_codes`
- `checkins`
- `photos`
- `voice_notes`
- `defects`
- `defect_comments`
- `defect_status_history`
- `customer_ratings`
- `reports`
- `report_approvals`
- `notifications`
- `notification_preferences`
- `signatures`
- `audit_logs`
- `ai_suggestions`
- `subscriptions`
- `storage_files`
- `storage_usage`
- `escalations`
- `messages`
- `support_tickets`
- `leads`
- `imports`
- `exports`
- `templates`
- `settings`

## Sicherheits- und Datenschutz-Hinweise

- Mandantenfähigkeit ist im Datenmodell zentral über `organization_id` vorbereitet.
- RLS ist in `schema.sql` beispielhaft aktiviert und muss vor Produktion vollständig pro Tabelle finalisiert werden.
- GPS ist nur beim Check-in/Check-out vorgesehen, kein Dauertracking.
- Auftraggeber sehen nur freigegebene Fotos/Berichte.
- Kundenbewertungen sind intern und nicht für Reinigungskräfte sichtbar.
- Audit-Log ist für Nachvollziehbarkeit vorbereitet.
- Vor Livegang notwendig: Datenschutzerklärung, AV-Vertrag, TOMs, Löschkonzept, Betriebsrats-/Arbeitnehmerdatenschutzprüfung, Anbieterlisten, Cookie-/Tracking-Konzept, Impressum.

## Offene TODOs für Produktionsreife

1. Supabase Auth anbinden.
2. RLS-Policies vollständig pro Rolle und Sichtbarkeit implementieren.
3. Storage Buckets für Fotos, Audios, Signaturen und PDFs anlegen.
4. QR-Code-Kamera-Scanner mit Browser-API oder Library finalisieren.
5. Server Actions/API-Routen für Leads, Einsätze, Check-ins, Fotos und Mängel ergänzen.
6. Echte PDF-Generierung serverseitig integrieren.
7. E-Mail-Provider anschließen; Push/WhatsApp/SMS-Adapter implementieren.
8. Offline-Queue mit IndexedDB und Konfliktauflösung finalisieren.
9. Stripe/Mollie Billing anbinden.
10. KI-Provider mit menschlichem Review-Workflow anbinden.
11. End-to-End Tests und Rechte-Tests ergänzen.
12. Design mit echten Mockups feinjustieren.

## Akzeptanzkriterien-Abdeckung

Der MVP deckt die wichtigsten Akzeptanzkriterien für eine Demo und Kundengewinnung ab: Landingpage, Leadformular, getrennte Rollenoberflächen, Mitarbeiter-App, QR-Fallback, Checklisten, Fotodokumentation, Mängel, Kunden-Dashboard, Admin-Dashboard, Berichtsvorschau, Onboarding, Audit-/RLS-Datenmodell, SaaS-Pläne, Speicherverwaltung, Offline-/Sync-Vorbereitung, Eskalationen, Vorlagen, White-Label-/Branding-Vorbereitung und KI-Assistenzstruktur.
