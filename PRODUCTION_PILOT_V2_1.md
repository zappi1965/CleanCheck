# CleanCheck Production Pilot V2.1

## Ziel dieses Releases

V2.1 überführt die modulare Plattform aus dem umfangreichen V2-Funktionsstand in einen belastbareren Pilotbetrieb. Der Schwerpunkt liegt auf einem klaren Golden Path, robuster Mandantentrennung, sicherer Nachweisführung, mobilem Arbeiten und einer konsistenten Bedienoberfläche.

CleanCheck sowie FoodCheck, FacilityCheck, SafetyCheck, HospitalityCheck und SiteCheck bleiben gemeinsame Arbeitsbereiche derselben Plattform.

## Umgesetzter Golden Path

1. Organisation und aktive Module konfigurieren.
2. Standort, Ressource oder Projekt auswählen.
3. Vorlage und Prüfplan zuordnen.
4. Mitarbeiter einladen oder Demo-Rolle verwenden.
5. QR-Code beziehungsweise manuelle Auswahl nutzen.
6. Prüfung mobil starten und Nachweise erfassen.
7. Abweichung oder Mangel erzeugen.
8. Maßnahme mit Verantwortung und Frist anlegen.
9. Nachweis der Behebung erfassen.
10. Nachkontrolle beziehungsweise Freigabe durchführen.
11. Kundenfreigabe und Bericht erzeugen.
12. Aktivitäts- und Statusverlauf nachvollziehen.

## UI-/UX- und Mobile-Optimierungen

- responsive App-Shell mit Desktop-Seitenleiste und mobilem Drawer
- feste mobile Bottom-Navigation für zentrale Arbeitsbereiche
- Navigationssuche, Gruppen, aktive Zustände und rollenbezogene Schnellaktionen
- große Touch-Flächen, Safe-Area-Abstände und kompakte mobile Karten
- Skip-Link, Fokuszustände, reduzierte Bewegung und barriereärmere Kontraste
- globale Toast-Rückmeldungen und verständlichere Fehlerzustände
- verbesserte Loading-, Empty- und Offline-Zustände
- geführtes Go-live-Onboarding mit gespeichertem Fortschritt
- Modulfilter, Statusfilter und persistente Ansichten
- mobile Nachweisflüsse ohne Schein-Erfolg bei fehlgeschlagenen Uploads
- Abschluss einer Prüfung nur nach bestätigter Serverantwort oder nachvollziehbar eingereihter Offline-Aktion

## QoL-Verbesserungen

- Navigationssuche und kontextabhängige Schnellaktionen
- konsistenter Online-/Offline- und Synchronisationsstatus
- idempotente Offline-Warteschlange mit verständlichen Fehlern
- einsatzbezogene Aufgabenstände statt globaler Haken
- automatische Zwischenspeicherung in mobilen Workflows
- klarere Rollen- und Modulkennzeichnungen
- sichere CSV-Ausgabe mit Schutz vor Spreadsheet-Formeln
- geführte Pilotpakete für CleanCheck, FacilityCheck und HospitalityCheck
- wiederholbarer Security-Smoke-Test über `npm run smoke:security`

## Sicherheits- und Abuse-Härtung

- HMAC-signierte, ablaufende und HttpOnly-gespeicherte Sessions
- Routenschutz für geschützte UI- und API-Bereiche standardmäßig aktiv
- Rollen- und Organisationsprüfung auf serverseitigen Fachendpunkten
- kein Fallback auf den ersten Datensatz bei ungültigen IDs
- Einsatz-, Task-, Foto-, Signatur-, QR- und Berichtszugriffe an den zugänglichen Datensatz gebunden
- keine normalen Nutzerzugriffe über Supabase Service Role
- private Uploadablage, Dateisignaturprüfung, zufällige Dateinamen und Pfadschutz
- geschützte Dateiauslieferung statt öffentlichem Uploadverzeichnis
- QR-Token werden nicht als wiederverwendbarer Klartext protokolliert
- Cross-Site-Schreibzugriffe, übergroße Requests und Login-Brute-Force begrenzt
- kontrollierte Registrierung und sichere Passwort-Reset-Weiterleitungen
- interne Notizen, Empfängerlisten und vertrauliche Felder bleiben rollenbezogen verborgen
- Audit-Einträge sind append-only; abgeschlossene Nachweise sind gegen normale Nachbearbeitung geschützt

## Datenbankmigrationen

Bei einer bestehenden Datenbank werden die Migrationen in dieser Reihenfolge angewandt:

1. vorhandene Basisdateien gemäß `README.md`
2. `database/migrations/20260714_modular_platform.sql`
3. `database/migrations/20260714_production_pilot_hardening.sql`

Die Hardening-Migration ergänzt unter anderem:

- RLS für neue beziehungsweise bislang unzureichend geschützte Metadaten
- sichere Organisations- und Rollenhilfsfunktionen
- organisationsbezogene Storage-Policies
- Policies für Einsätze, Aufgaben, Check-ins, Fotos, Mängel, Berichte und Signaturen
- append-only Audit-Trail
- zusätzliche Indizes für häufige Mandanten- und Statusfilter

Migrationen zuerst in einem separaten Staging-Supabase-Projekt ausführen und mit mindestens zwei Organisationen sowie allen Rollen testen.

## Erforderliche Produktionsvariablen

Mindestens:

```env
NODE_ENV=production
NEXT_PUBLIC_BACKEND_MODE=supabase-pilot
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
SESSION_SECRET=<mindestens 32 zufällige Zeichen>
AUTH_GUARD=strict
DEMO_FALLBACK=disabled
REQUIRE_SUPABASE=true
RLS_TEST_MODE=strict
PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_PROOF_ENFORCEMENT_MODE=strict
NEXT_PUBLIC_APP_URL=https://...
```

Die Service Role darf nur serverseitig und ausschließlich für die dokumentierten administrativen Infrastrukturvorgänge verwendet werden.

## Qualitäts- und Testbefehle

```bash
npm ci
npm run verify
npm run smoke:production
npm run smoke:security
npm run build
```

`npm run verify` umfasst TypeScript, ESLint, alle Unit-/Security-Tests und den Button-Audit.

## Verifizierter Stand in der Erstellungsumgebung

- TypeScript: bestanden
- ESLint: bestanden
- automatisierte Tests: 19 von 19 bestanden
- Button-Audit: bestanden
- Rollen-/Mandanten-Smoke-Test: bestanden
- Landingpage, Login und Deployment-Health im Next-Server: HTTP 200
- anonyme geschützte API: HTTP 401
- unberechtigter Mitarbeiter-Schreibzugriff: HTTP 403
- Mitarbeiterzugriff auf Adminbereich: rollenbezogene Weiterleitung

## Bekannte Einschränkungen

1. Der Next.js-Produktionsbuild kompiliert in der bereitgestellten Containerumgebung die Anwendung, der Next-interne Abschlussworker beendet sich dort jedoch nicht zuverlässig. TypeScript und ESLint werden deshalb vor dem Build explizit separat ausgeführt. Auf der tatsächlichen Zielplattform muss `npm run build` nochmals vollständig bis Exit-Code 0 geprüft werden.
2. Der npm-Auditdienst der Erstellungsumgebung antwortete mit einem fehlerhaften `400 Invalid package tree`. Es wird daher kein erfundenes Schwachstellenresultat ausgewiesen. Vor Deployment ist `npm audit --omit=dev` in der Ziel-CI erneut auszuführen.
3. Supabase-Migrationen und RLS wurden statisch sowie durch Testmatrix geprüft, müssen aber vor dem Livegang zusätzlich gegen ein echtes Staging-Projekt mit realen Auth-JWTs getestet werden.
4. E-Mail-Zustellung, Passwort-Reset, Push, Webhooks, SMS und externe Integrationen benötigen echte Providerzugänge.
5. Datenschutz, Auftragsverarbeitung, TOMs, Löschkonzept und fachliche Hinweise benötigen vor dem Verkauf eine rechtliche beziehungsweise fachliche Prüfung.
6. Fotoanalyse und KI-Klassifizierung bleiben unterstützende Hinweise und ersetzen keine qualifizierte Bewertung.

## Empfohlener Pilotumfang

Für den ersten bezahlten Pilot sollten CleanCheck, FacilityCheck und HospitalityCheck aktiv vermarktet werden. FoodCheck, SafetyCheck und SiteCheck bleiben vollständig navigierbar, werden aber zunächst mit ausgewählten Pilotkunden eingeführt. Das reduziert Support- und Einführungsrisiken, ohne die gemeinsame Plattformarchitektur einzuschränken.
