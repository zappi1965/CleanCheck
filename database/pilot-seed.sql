-- Optionaler Seed für den ersten echten Supabase-Pilot.
-- Reihenfolge: schema.sql -> supabase-pilot.sql -> pilot-seed.sql
-- Wichtig: Auth-User in Supabase sollten für produktive Tests mit denselben UUIDs oder per Mapping angelegt werden.
-- Für Service-Role-API/Dev reicht dieser Seed für Daten-, Storage- und Report-Flows.

insert into organizations (id, external_id, name, type, subscription_plan, subscription_status, max_objects, max_users, max_storage_mb, max_ai_requests_per_month, settings)
values
('00000000-0000-0000-0000-000000000000', 'org-platform', 'CleanCheck Betreiber', 'platform', 'Premium', 'active', 9999, 9999, 999999, 999999, '{"productName":"CleanCheck","gpsMode":"optional","reportApproval":"internal_review","hideEmployeeRatings":true}'),
('00000000-0000-0000-0000-000000000001', 'org-saubernord', 'SauberNord GmbH', 'cleaning_company', 'Pro', 'trial', 25, 25, 25000, 1000, '{"productName":"ObjektCheck","gpsMode":"required_checkin_checkout","reportApproval":"internal_review","hideEmployeeRatings":true}'),
('00000000-0000-0000-0000-000000000002', 'org-property', 'Hausverwaltung Mustermann GmbH', 'property_manager', 'Premium', 'active', 100, 80, 100000, 5000, '{"productName":"CleanCheck","gpsMode":"optional","reportApproval":"manual","hideEmployeeRatings":true}')
on conflict (id) do update set external_id = excluded.external_id, settings = excluded.settings;

insert into profiles (id, external_id, full_name, email, default_language)
values
('30000000-0000-0000-0000-000000000001', 'u-platform', 'Plattform Admin', 'platform@cleancheck.demo', 'de'),
('30000000-0000-0000-0000-000000000002', 'u-admin', 'Nina Sauber', 'admin@cleancheck.demo', 'de'),
('30000000-0000-0000-0000-000000000003', 'u-lead', 'Thomas Objektleiter', 'team@cleancheck.demo', 'de'),
('30000000-0000-0000-0000-000000000004', 'u-employee', 'Anna Kowalska', 'employee@cleancheck.demo', 'pl'),
('30000000-0000-0000-0000-000000000005', 'u-customer', 'Mara Müller', 'customer@cleancheck.demo', 'de'),
('30000000-0000-0000-0000-000000000006', 'u-property', 'Hausverwaltung Mustermann', 'property@cleancheck.demo', 'de')
on conflict (id) do update set external_id = excluded.external_id, full_name = excluded.full_name, email = excluded.email;

insert into organization_members (organization_id, user_id, role, active)
values
('00000000-0000-0000-0000-000000000000', '30000000-0000-0000-0000-000000000001', 'platform_admin', true),
('00000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000002', 'service_admin', true),
('00000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000003', 'team_lead', true),
('00000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', 'employee', true),
('00000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000005', 'customer', true),
('00000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000006', 'property_manager', true)
on conflict (organization_id, user_id) do update set role = excluded.role, active = excluded.active;

insert into customers (id, external_id, organization_id, name, contact_name, email, status)
values
('10000000-0000-0000-0000-000000000001', 'c-mueller', '00000000-0000-0000-0000-000000000001', 'Büro Müller GmbH', 'Mara Müller', 'mara@mueller.demo', 'active'),
('10000000-0000-0000-0000-000000000002', 'c-meier', '00000000-0000-0000-0000-000000000001', 'Ferienwohnungen Meier', 'Jens Meier', 'jens@meier.demo', 'active'),
('10000000-0000-0000-0000-000000000003', 'c-praxis', '00000000-0000-0000-0000-000000000001', 'Praxis Schmidt', 'Dr. Lea Schmidt', 'praxis@schmidt.demo', 'in_onboarding')
on conflict (id) do update set external_id = excluded.external_id, name = excluded.name;

insert into objects (id, external_id, organization_id, customer_id, name, address, type, qr_code_token, photo_visibility_setting, gps_required, signature_required)
values
('20000000-0000-0000-0000-000000000001', 'obj-buero', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Büro Müller GmbH', 'Bahnhofstraße 15, 80331 München', 'Büro', 'cc_obj_buero_muellergmbh', 'approved_only', true, false),
('20000000-0000-0000-0000-000000000002', 'obj-seeblick', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', 'Ferienwohnung Seeblick', 'Strandweg 8, 23946 Ostseebad', 'Ferienwohnung', 'cc_obj_ferienwohnung_seeblick', 'reports_only', false, true),
('20000000-0000-0000-0000-000000000003', 'obj-praxis', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', 'Praxis Schmidt', 'Lindenstraße 4, 19053 Schwerin', 'Praxis', 'cc_obj_praxis_schmidt', 'approved_only', true, false)
on conflict (id) do update set external_id = excluded.external_id, qr_code_token = excluded.qr_code_token;

insert into object_areas (id, external_id, organization_id, object_id, name, sort_order, active)
values
('21000000-0000-0000-0000-000000000001', 'area-entry', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Eingangsbereich', 1, true),
('21000000-0000-0000-0000-000000000002', 'area-kitchen', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Küche', 2, true),
('21000000-0000-0000-0000-000000000003', 'area-wc-d', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Sanitärbereich – Damen WC', 3, true),
('21000000-0000-0000-0000-000000000004', 'area-wc-h', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Sanitärbereich – Herren WC', 4, true),
('21000000-0000-0000-0000-000000000005', 'area-office', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Bürofläche', 5, true)
on conflict (id) do update set external_id = excluded.external_id, name = excluded.name;

insert into checklists (id, external_id, organization_id, object_id, name, frequency, active)
values
('40000000-0000-0000-0000-000000000001', 'cl-buero-daily', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Tägliche Büroreinigung', 'daily', true)
on conflict (id) do update set external_id = excluded.external_id, name = excluded.name;

insert into checklist_tasks (id, external_id, organization_id, checklist_id, area_id, title, description, frequency, estimated_minutes, required, photo_mode, min_photos, before_photo_required, after_photo_required, allow_voice_note, allow_defect, customer_photo_visible, sort_order, active)
values
('40000000-0000-0000-0000-000000000101', 'task-entry', '00000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000001', 'Eingangsbereich gewischt', 'Boden feucht wischen, Fußmatte kontrollieren.', 'daily', 8, true, 'min_one', 1, false, true, true, true, true, 1, true),
('40000000-0000-0000-0000-000000000102', 'task-trash', '00000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000005', 'Mülleimer geleert', 'Alle sichtbaren Mülleimer leeren und Müllbeutel ersetzen.', 'daily', 10, true, 'optional', 0, false, false, false, true, true, 2, true),
('40000000-0000-0000-0000-000000000103', 'task-wc', '00000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000003', 'Sanitärbereich geprüft', 'Damen- und Herren-WC reinigen, Spiegel prüfen, Geruchskontrolle.', 'daily', 15, true, 'before_after', 2, true, true, true, true, true, 3, true),
('40000000-0000-0000-0000-000000000104', 'task-soap', '00000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000003', 'Seife/Papier kontrolliert', 'Seife, Papierhandtücher und Toilettenpapier auffüllen.', 'daily', 6, true, 'on_defect', 0, false, false, false, true, true, 4, true),
('40000000-0000-0000-0000-000000000105', 'task-kitchen', '00000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000002', 'Küche gereinigt', 'Arbeitsflächen reinigen, Spülbereich prüfen, Boden wischen.', 'daily', 12, true, 'after', 1, false, true, true, true, true, 5, true)
on conflict (id) do update set external_id = excluded.external_id, title = excluded.title;

insert into shifts (id, external_id, organization_id, object_id, assigned_employee_id, checklist_id, scheduled_start, scheduled_end, actual_start, status, progress, requires_gps, requires_signature, created_by)
values
('50000000-0000-0000-0000-000000000001', 'shift-today', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000001', '2026-07-07T08:00:00+02:00', '2026-07-07T09:15:00+02:00', '2026-07-07T08:03:00+02:00', 'started', 72, true, false, '30000000-0000-0000-0000-000000000002'),
('50000000-0000-0000-0000-000000000002', 'shift-seeblick', '00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000001', '2026-07-07T11:00:00+02:00', '2026-07-07T12:30:00+02:00', null, 'planned', 0, false, true, '30000000-0000-0000-0000-000000000002')
on conflict (id) do update set external_id = excluded.external_id, status = excluded.status, progress = excluded.progress;

insert into shift_tasks (id, external_id, organization_id, shift_id, checklist_task_id, completed, completed_at, completed_by)
values
('51000000-0000-0000-0000-000000000101', 'shift-task-entry', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000101', true, '2026-07-07T08:32:00+02:00', '30000000-0000-0000-0000-000000000004'),
('51000000-0000-0000-0000-000000000102', 'shift-task-trash', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000102', true, '2026-07-07T08:36:00+02:00', '30000000-0000-0000-0000-000000000004'),
('51000000-0000-0000-0000-000000000103', 'shift-task-wc', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000103', true, '2026-07-07T08:40:00+02:00', '30000000-0000-0000-0000-000000000004'),
('51000000-0000-0000-0000-000000000104', 'shift-task-soap', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000104', false, null, null),
('51000000-0000-0000-0000-000000000105', 'shift-task-kitchen', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000105', false, null, null)
on conflict (id) do update set completed = excluded.completed, completed_at = excluded.completed_at;

insert into qr_codes (organization_id, object_id, token, active)
values ('00000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'cc_obj_buero_muellergmbh', true)
on conflict (token) do update set active = true;

insert into defects (id, external_id, organization_id, shift_id, object_id, area_id, title, description, priority, status, reported_by, visible_to_customer, potential_extra_service, created_at, updated_at)
values
('60000000-0000-0000-0000-000000000001', 'def-soap', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000003', 'Seifenspender locker', 'Seifenspender an der Wand ist locker und wackelt.', 'medium', 'in_progress', '30000000-0000-0000-0000-000000000004', true, true, '2026-07-07T08:41:00+02:00', '2026-07-07T09:05:00+02:00')
on conflict (id) do update set external_id = excluded.external_id, status = excluded.status;

insert into photos (id, external_id, organization_id, shift_id, area_id, type, url, timestamp, uploaded_by, visible_to_customer, ai_description)
values
('70000000-0000-0000-0000-000000000001', 'photo-entry-1', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000001', 'after', '/demo-photo-entry.jpg', '2026-07-07T08:34:00+02:00', '30000000-0000-0000-0000-000000000004', true, 'Eingang sauber dokumentiert'),
('70000000-0000-0000-0000-000000000002', 'photo-kitchen-1', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '21000000-0000-0000-0000-000000000002', 'after', '/demo-photo-kitchen.jpg', '2026-07-07T08:42:00+02:00', '30000000-0000-0000-0000-000000000004', true, 'Arbeitsflächen gereinigt')
on conflict (id) do update set external_id = excluded.external_id, visible_to_customer = excluded.visible_to_customer;

insert into reports (id, external_id, organization_id, shift_id, status, summary, customer_visible, created_at)
values
('80000000-0000-0000-0000-000000000001', 'report-shift-today', '00000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', 'waiting_approval', 'Der Einsatz wurde begonnen. Dokumentation, Pflichtfotos und interne Freigabe werden im Demo-Flow fortgeschrieben.', false, '2026-07-07T09:04:00+02:00')
on conflict (id) do update set external_id = excluded.external_id, status = excluded.status, summary = excluded.summary;

insert into leads (external_id, organization_id, name, company, email, phone, industry, role, objects_count, employees_count, desired_features, message, privacy_accepted, status, notes, demo_date)
values
('lead-1', '00000000-0000-0000-0000-000000000001', 'Jan Behrens', 'KlarGlanz Reinigung', 'jan@klarglanz.demo', '+49 385 000000', 'Reinigungsfirma', 'Inhaber', 18, 12, array['QR-Check-in','Fotodokumentation','PDF-Berichte'], 'Wir möchten Reklamationen besser dokumentieren.', true, 'demo_scheduled', 'Demo für Freitag vorbereiten', '2026-07-10'),
('lead-2', '00000000-0000-0000-0000-000000000001', 'Sophie Krüger', 'Ferienservice Küste', 'sophie@kueste.demo', '+49 381 000000', 'Ferienwohnungsservice', 'Betriebsleitung', 32, 9, array['Vorher-/Nachher-Fotos','Kunden-Dashboard','Mängelmanagement'], 'Wichtig ist mobile Nutzung in Ferienwohnungen.', true, 'new', null, null)
on conflict (external_id) do update set status = excluded.status, notes = excluded.notes;
