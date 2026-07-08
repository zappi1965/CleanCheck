-- CleanCheck Supabase Pilot-Migration
-- Diese Datei ergänzt schema.sql um einen klaren Pilot-Schnitt für Stufe 2.
-- Reihenfolge: 1) schema.sql ausführen, 2) diese Datei prüfen/anpassen, 3) Storage Buckets anlegen.

-- Hilfsfunktionen für RLS. In Supabase entspricht auth.uid() dem eingeloggten Profil.
create or replace function public.current_organization_ids()
returns uuid[]
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(array_agg(organization_id), '{}')
  from organization_members
  where user_id = auth.uid()
    and active = true;
$$;

create or replace function public.current_role_in_org(target_organization_id uuid)
returns member_role
language sql
stable
security definer
set search_path = public
as $$
  select role
  from organization_members
  where user_id = auth.uid()
    and organization_id = target_organization_id
    and active = true
  limit 1;
$$;

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from organization_members
    where user_id = auth.uid()
      and role = 'platform_admin'
      and active = true
  );
$$;

-- RLS für Pilot-Kern. Weitere Tabellen werden nach demselben Muster erweitert.
alter table organizations enable row level security;
alter table customers enable row level security;
alter table objects enable row level security;
alter table object_areas enable row level security;
alter table checklists enable row level security;
alter table checklist_tasks enable row level security;
alter table shifts enable row level security;
alter table shift_tasks enable row level security;
alter table checkins enable row level security;
alter table photos enable row level security;
alter table defects enable row level security;
alter table reports enable row level security;
alter table audit_logs enable row level security;
alter table leads enable row level security;

drop policy if exists organizations_member_select on organizations;
create policy organizations_member_select on organizations
for select using (public.is_platform_admin() or id = any(public.current_organization_ids()));

drop policy if exists tenant_select_customers on customers;
create policy tenant_select_customers on customers
for select using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_write_customers on customers;
create policy tenant_write_customers on customers
for all using (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
) with check (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
);

drop policy if exists tenant_select_objects on objects;
create policy tenant_select_objects on objects
for select using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_write_objects on objects;
create policy tenant_write_objects on objects
for all using (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
) with check (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
);

drop policy if exists tenant_select_shifts on shifts;
create policy tenant_select_shifts on shifts
for select using (
  public.is_platform_admin()
  or organization_id = any(public.current_organization_ids())
);

drop policy if exists employee_update_own_shift on shifts;
create policy employee_update_own_shift on shifts
for update using (
  assigned_employee_id = auth.uid()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
  or public.is_platform_admin()
) with check (
  assigned_employee_id = auth.uid()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
  or public.is_platform_admin()
);

drop policy if exists tenant_select_shift_tasks on shift_tasks;
create policy tenant_select_shift_tasks on shift_tasks
for select using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists employee_update_shift_tasks on shift_tasks;
create policy employee_update_shift_tasks on shift_tasks
for update using (
  public.is_platform_admin()
  or organization_id = any(public.current_organization_ids())
) with check (
  public.is_platform_admin()
  or organization_id = any(public.current_organization_ids())
);

drop policy if exists tenant_insert_checkins on checkins;
create policy tenant_insert_checkins on checkins
for insert with check (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_select_checkins on checkins;
create policy tenant_select_checkins on checkins
for select using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_select_photos on photos;
create policy tenant_select_photos on photos
for select using (
  public.is_platform_admin()
  or organization_id = any(public.current_organization_ids())
);

drop policy if exists tenant_write_photos on photos;
create policy tenant_write_photos on photos
for all using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()))
with check (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_select_defects on defects;
create policy tenant_select_defects on defects
for select using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_write_defects on defects;
create policy tenant_write_defects on defects
for all using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()))
with check (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists tenant_select_reports on reports;
create policy tenant_select_reports on reports
for select using (public.is_platform_admin() or organization_id = any(public.current_organization_ids()));

drop policy if exists admin_write_reports on reports;
create policy admin_write_reports on reports
for all using (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
) with check (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
);

drop policy if exists admin_select_audit_logs on audit_logs;
create policy admin_select_audit_logs on audit_logs
for select using (
  public.is_platform_admin()
  or public.current_role_in_org(organization_id) in ('service_admin', 'team_lead', 'property_manager')
);

drop policy if exists platform_or_service_leads on leads;
create policy platform_or_service_leads on leads
for all using (
  public.is_platform_admin()
  or organization_id = any(public.current_organization_ids())
) with check (
  public.is_platform_admin()
  or organization_id = any(public.current_organization_ids())
);

-- Storage-Buckets in Supabase UI/SQL anlegen:
-- insert into storage.buckets (id, name, public) values ('photos', 'photos', false) on conflict do nothing;
-- insert into storage.buckets (id, name, public) values ('voice-notes', 'voice-notes', false) on conflict do nothing;
-- insert into storage.buckets (id, name, public) values ('signatures', 'signatures', false) on conflict do nothing;
-- insert into storage.buckets (id, name, public) values ('reports', 'reports', false) on conflict do nothing;

-- Stage 3: echter technischer Pilot – Konsistenzfelder, Storage, Views, Seedsicherheit
-- Diese Ergänzungen machen den Demo-/App-State sauber auf Supabase mapbar.

alter table organizations add column if not exists external_id text unique;
alter table profiles add column if not exists external_id text unique;
alter table customers add column if not exists external_id text unique;
alter table objects add column if not exists external_id text unique;
alter table object_areas add column if not exists external_id text unique;
alter table checklists add column if not exists external_id text unique;
alter table checklist_tasks add column if not exists external_id text unique;
alter table shifts add column if not exists external_id text unique;
alter table shift_tasks add column if not exists external_id text unique;
alter table photos add column if not exists external_id text unique;
alter table defects add column if not exists external_id text unique;
alter table reports add column if not exists external_id text unique;
alter table signatures add column if not exists external_id text unique;
alter table leads add column if not exists external_id text unique;
alter table leads add column if not exists organization_id uuid references organizations(id) on delete set null;
alter table audit_logs add column if not exists entity_external_id text;
alter table reports add column if not exists approved_at timestamptz;

create index if not exists idx_objects_qr_token on objects(qr_code_token);
create index if not exists idx_shifts_external_id on shifts(external_id);
create index if not exists idx_shift_tasks_shift_id on shift_tasks(shift_id);
create index if not exists idx_photos_shift_id on photos(shift_id);
create index if not exists idx_defects_shift_id on defects(shift_id);
create index if not exists idx_reports_shift_id on reports(shift_id);
create index if not exists idx_leads_org_status on leads(organization_id, status);

-- Öffentliche Demo-/Pilot-Views: die App nutzt external_id, echte DB bleibt UUID-basiert.
create or replace view public.pilot_shifts as
select
  s.*,
  o.external_id as object_external_id,
  p.external_id as employee_external_id,
  cb.external_id as created_by_external_id,
  cl.external_id as checklist_external_id
from shifts s
left join objects o on o.id = s.object_id
left join profiles p on p.id = s.assigned_employee_id
left join profiles cb on cb.id = s.created_by
left join checklists cl on cl.id = s.checklist_id;

create or replace view public.pilot_shift_tasks as
select
  st.*,
  s.external_id as shift_external_id,
  ct.external_id as checklist_task_external_id
from shift_tasks st
left join shifts s on s.id = st.shift_id
left join checklist_tasks ct on ct.id = st.checklist_task_id;

create or replace view public.pilot_defects as
select
  d.*,
  s.external_id as shift_external_id,
  o.external_id as object_external_id,
  a.external_id as area_external_id,
  p.external_id as reported_by_external_id
from defects d
left join shifts s on s.id = d.shift_id
left join objects o on o.id = d.object_id
left join object_areas a on a.id = d.area_id
left join profiles p on p.id = d.reported_by;

create or replace view public.pilot_photos as
select
  ph.*,
  s.external_id as shift_external_id,
  st.external_id as task_external_id,
  a.external_id as area_external_id,
  a.name as area_name,
  sf.size_bytes
from photos ph
left join shifts s on s.id = ph.shift_id
left join shift_tasks st on st.id = ph.task_id
left join object_areas a on a.id = ph.area_id
left join storage_files sf on sf.id = ph.storage_file_id;

create or replace view public.pilot_reports as
select
  r.*,
  s.external_id as shift_external_id
from reports r
left join shifts s on s.id = r.shift_id;

-- Storage Buckets und serverseitige Policies. Für die Pilot-API wird serverseitig mit Service Role hochgeladen.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false), ('voice-notes', 'voice-notes', false), ('signatures', 'signatures', false), ('reports', 'reports', false)
on conflict (id) do nothing;

-- Lesbarkeit über signierte URLs/Service-Route vorbereiten. Keine öffentlichen Buckets.
drop policy if exists "cleancheck storage service read" on storage.objects;
create policy "cleancheck storage service read" on storage.objects
for select using (bucket_id in ('photos','voice-notes','signatures','reports'));

-- Leads dürfen über Service-API ohne eingeloggten Nutzer geschrieben werden; Admins sehen/org. bearbeiten sie über RLS.
drop policy if exists public_lead_insert on leads;
create policy public_lead_insert on leads
for insert with check (privacy_accepted = true);

-- Stage 5: customer-value workflow extensions
-- These tables turn the proof-of-service core into a workflow system: smart setup, attention items, recommendations, QR print jobs, defect actions and customer action items.

create table if not exists setup_wizard_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  created_by uuid references profiles(id),
  object_type text not null,
  object_name text not null,
  input jsonb not null default '{}'::jsonb,
  generated_plan jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','applied','discarded')),
  created_at timestamptz not null default now(),
  applied_at timestamptz
);

create table if not exists attention_items (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete cascade,
  object_id uuid references objects(id) on delete cascade,
  shift_id uuid references shifts(id) on delete cascade,
  defect_id uuid references defects(id) on delete set null,
  type text not null,
  title text not null,
  detail text,
  severity text not null default 'info' check (severity in ('info','warning','critical','success')),
  owner_user_id uuid references profiles(id),
  status text not null default 'open' check (status in ('open','seen','resolved','ignored')),
  due_at timestamptz,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create table if not exists recommendations (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete cascade,
  object_id uuid references objects(id) on delete cascade,
  title text not null,
  reason text not null,
  impact text,
  action text,
  source text not null default 'rules' check (source in ('rules','ai','manual')),
  status text not null default 'new' check (status in ('new','accepted','done','ignored')),
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists defect_actions (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete cascade,
  defect_id uuid references defects(id) on delete cascade,
  assigned_to uuid references profiles(id),
  action_type text not null check (action_type in ('assign','customer_reply','resolve_with_photo','extra_service','follow_up')),
  title text not null,
  description text,
  status text not null default 'open' check (status in ('open','in_progress','done','cancelled')),
  due_at timestamptz,
  requires_photo boolean not null default false,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists extra_service_requests (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete cascade,
  customer_id uuid references customers(id) on delete cascade,
  object_id uuid references objects(id) on delete cascade,
  defect_id uuid references defects(id) on delete set null,
  title text not null,
  description text,
  estimated_value_cents integer,
  currency text not null default 'EUR',
  status text not null default 'draft' check (status in ('draft','requested','offered','accepted','rejected','completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists qr_print_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  object_id uuid references objects(id) on delete cascade,
  template text not null default 'object_label',
  title text not null default 'ObjektCheck',
  instruction text not null default 'Bitte vor Arbeitsbeginn scannen.',
  generated_by uuid references profiles(id),
  generated_at timestamptz not null default now(),
  disabled_at timestamptz
);

create table if not exists report_snapshots (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  report_id uuid references reports(id) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists customer_action_items (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete cascade,
  customer_id uuid references customers(id) on delete cascade,
  object_id uuid references objects(id) on delete cascade,
  title text not null,
  description text,
  action_type text not null check (action_type in ('review_report','confirm_defect','answer_question','request_extra_service','rate_shift','download_export')),
  status text not null default 'open' check (status in ('open','done','dismissed')),
  due_at timestamptz,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists branch_profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  labels jsonb not null default '{}'::jsonb,
  templates jsonb not null default '[]'::jsonb,
  extra_fields jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table setup_wizard_runs enable row level security;
alter table attention_items enable row level security;
alter table recommendations enable row level security;
alter table defect_actions enable row level security;
alter table extra_service_requests enable row level security;
alter table qr_print_jobs enable row level security;
alter table report_snapshots enable row level security;
alter table customer_action_items enable row level security;
alter table branch_profiles enable row level security;

drop policy if exists "setup_wizard_runs org members" on setup_wizard_runs;
create policy "setup_wizard_runs org members" on setup_wizard_runs for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "attention_items org members" on attention_items;
create policy "attention_items org members" on attention_items for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "recommendations org members" on recommendations;
create policy "recommendations org members" on recommendations for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "defect_actions org members" on defect_actions;
create policy "defect_actions org members" on defect_actions for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "extra_service_requests org members" on extra_service_requests;
create policy "extra_service_requests org members" on extra_service_requests for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "qr_print_jobs org members" on qr_print_jobs;
create policy "qr_print_jobs org members" on qr_print_jobs for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "report_snapshots org members" on report_snapshots;
create policy "report_snapshots org members" on report_snapshots for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "customer_action_items org members" on customer_action_items;
create policy "customer_action_items org members" on customer_action_items for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "branch_profiles platform readable" on branch_profiles;
create policy "branch_profiles platform readable" on branch_profiles for select using (true);

insert into branch_profiles (name, labels, templates, extra_fields) values
('Reinigung', '{"shift":"Einsatz","task":"Checkliste","defect":"Mangel","report":"Reinigungsbericht"}'::jsonb, '["Büro","Praxis","Treppenhaus","Ferienwohnung"]'::jsonb, '["Fotopflicht","Verbrauchsmittel","Kundenbewertung"]'::jsonb),
('Hausmeister', '{"shift":"Objektkontrolle","task":"Kontrollpunkt","defect":"Schaden","report":"Maßnahmenbericht"}'::jsonb, '["Wohnanlage","Müllplatz","Außenanlage","Technikraum"]'::jsonb, '["Frist","Zuständigkeit","Folgekontrolle"]'::jsonb),
('Ferienwohnung', '{"shift":"Wechselreinigung","task":"Inventarprüfung","defect":"Gästeschaden","report":"Übergabebericht"}'::jsonb, '["Bad","Küche","Schlafzimmer","Terrasse"]'::jsonb, '["Gästewechsel","Inventar","Schäden"]'::jsonb),
('Handwerk/Wartung', '{"shift":"Auftrag","task":"Arbeitsschritt","defect":"Abweichung","report":"Servicebericht"}'::jsonb, '["Wartung","Montage","Prüfung","Abnahme"]'::jsonb, '["Material","Arbeitszeit","Kundenabnahme"]'::jsonb)
on conflict (name) do update set labels = excluded.labels, templates = excluded.templates, extra_fields = excluded.extra_fields, active = true;

-- Stage 6 technical hardening: completion rules, exports, integrations, webhook event log
create table if not exists proof_rule_sets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  name text not null default 'Standard-Nachweisregeln',
  strict_mode boolean not null default false,
  require_all_required_tasks boolean not null default true,
  require_required_photos boolean not null default true,
  require_signature_when_configured boolean not null default true,
  require_gps_when_configured boolean not null default true,
  block_on_failed_sync boolean not null default true,
  warn_on_open_high_defects boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists proof_validation_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  shift_id uuid references shifts(id) on delete cascade,
  actor_user_id uuid references profiles(id) on delete set null,
  can_complete boolean not null,
  score integer not null default 0,
  blockers jsonb not null default '[]'::jsonb,
  warnings jsonb not null default '[]'::jsonb,
  strict_mode boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  event_type text not null,
  source text not null default 'cleancheck',
  payload jsonb not null default '{}'::jsonb,
  delivery_status text not null default 'received',
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists integration_connections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  provider text not null,
  status text not null default 'planned',
  config jsonb not null default '{}'::jsonb,
  last_test_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists export_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  requested_by uuid references profiles(id) on delete set null,
  resource text not null,
  format text not null default 'csv',
  status text not null default 'created',
  file_url text,
  filters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  finished_at timestamptz
);

alter table proof_rule_sets enable row level security;
alter table proof_validation_runs enable row level security;
alter table webhook_events enable row level security;
alter table integration_connections enable row level security;
alter table export_jobs enable row level security;

drop policy if exists "proof_rule_sets org members" on proof_rule_sets;
create policy "proof_rule_sets org members" on proof_rule_sets for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "proof_validation_runs org members" on proof_validation_runs;
create policy "proof_validation_runs org members" on proof_validation_runs for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "webhook_events org members" on webhook_events;
create policy "webhook_events org members" on webhook_events for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "integration_connections org members" on integration_connections;
create policy "integration_connections org members" on integration_connections for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));
drop policy if exists "export_jobs org members" on export_jobs;
create policy "export_jobs org members" on export_jobs for all using (is_member_of(organization_id)) with check (is_member_of(organization_id));

insert into proof_rule_sets (organization_id, name, strict_mode)
values ('00000000-0000-0000-0000-000000000001', 'Pilot-Regeln: Pflichtnachweise prüfen', false)
on conflict do nothing;
