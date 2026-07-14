-- CleanCheck modular platform migration
-- Extends existing organizations + organization_members without replacing legacy CleanCheck tables.
begin;

create extension if not exists pgcrypto;

create table if not exists platform_modules (
  id uuid primary key default gen_random_uuid(),
  module_key text not null unique check (module_key in ('cleancheck','foodcheck','facilitycheck','safetycheck','hospitalitycheck','sitecheck')),
  name text not null,
  description text not null default '',
  accent_color text not null default '#0ea5e9',
  is_system boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists organization_modules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_id uuid not null references platform_modules(id) on delete cascade,
  enabled boolean not null default true,
  navigation jsonb not null default '[]'::jsonb,
  feature_flags jsonb not null default '{}'::jsonb,
  terminology jsonb not null default '{}'::jsonb,
  default_dashboard text,
  default_mobile_home text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, module_id)
);
create index if not exists idx_org_modules_org on organization_modules(organization_id, enabled);

create table if not exists resource_types (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  label text not null,
  allowed_parent_keys text[] not null default '{}',
  metadata_schema jsonb not null default '{}'::jsonb
);

create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_key text not null check (module_key in ('cleancheck','foodcheck','facilitycheck','safetycheck','hospitalitycheck','sitecheck')),
  resource_type_id uuid not null references resource_types(id),
  parent_id uuid references resources(id) on delete restrict,
  customer_id uuid references customers(id) on delete set null,
  name text not null,
  code text not null,
  status text not null default 'active' check (status in ('active','inspection_due','blocked','out_of_service','completed','archived')),
  metadata jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (organization_id, code)
);
create index if not exists idx_resources_org_module on resources(organization_id, module_key, status);
create index if not exists idx_resources_parent on resources(parent_id);
create index if not exists idx_resources_metadata_gin on resources using gin(metadata);

create table if not exists permissions (
  id uuid primary key default gen_random_uuid(),
  permission_key text not null unique,
  description text not null
);
create table if not exists platform_roles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  name text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  unique nulls not distinct (organization_id, name)
);
create table if not exists role_permissions (
  role_id uuid not null references platform_roles(id) on delete cascade,
  permission_id uuid not null references permissions(id) on delete cascade,
  primary key(role_id, permission_id)
);
create table if not exists membership_roles (
  organization_member_id uuid not null references organization_members(id) on delete cascade,
  role_id uuid not null references platform_roles(id) on delete cascade,
  primary key(organization_member_id, role_id)
);

create table if not exists inspection_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_key text not null,
  name text not null,
  inspection_type text not null default 'internal_visual',
  required_qualification_id uuid,
  version integer not null default 1,
  is_published boolean not null default false,
  workflow_config jsonb not null default '{}'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_templates_org_module on inspection_templates(organization_id, module_key, is_published);

create table if not exists template_sections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  template_id uuid not null references inspection_templates(id) on delete cascade,
  title text not null,
  position integer not null,
  unique(template_id, position)
);
create table if not exists template_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  section_id uuid not null references template_sections(id) on delete cascade,
  label text not null,
  field_type text not null,
  position integer not null,
  required boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  conditions jsonb not null default '[]'::jsonb,
  unique(section_id, position)
);

create table if not exists inspection_schedules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_key text not null,
  template_id uuid not null references inspection_templates(id) on delete cascade,
  resource_id uuid not null references resources(id) on delete cascade,
  recurrence_rule text,
  event_trigger text,
  timezone text not null default 'Europe/Berlin',
  next_due_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists idx_schedule_due on inspection_schedules(organization_id, active, next_due_at);

create table if not exists inspections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_key text not null,
  template_id uuid not null references inspection_templates(id),
  template_version integer not null,
  resource_id uuid not null references resources(id),
  schedule_id uuid references inspection_schedules(id) on delete set null,
  assigned_to uuid,
  performed_by uuid,
  status text not null default 'planned' check (status in ('planned','in_progress','paused','submitted','verification_required','approved','rejected','cancelled')),
  started_at timestamptz,
  submitted_at timestamptz,
  approved_at timestamptz,
  completed_snapshot jsonb,
  sync_version bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_inspections_org_status on inspections(organization_id, module_key, status, created_at desc);
create index if not exists idx_inspections_assignee on inspections(assigned_to, status);

create table if not exists inspection_answers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  inspection_id uuid not null references inspections(id) on delete cascade,
  template_item_id uuid not null references template_items(id),
  answer jsonb not null,
  is_deviation boolean not null default false,
  captured_by uuid default auth.uid(),
  captured_at timestamptz not null default now(),
  client_mutation_id uuid,
  unique nulls not distinct(inspection_id, template_item_id, client_mutation_id)
);

create table if not exists measurements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  inspection_id uuid references inspections(id) on delete cascade,
  resource_id uuid not null references resources(id),
  measurement_type text not null,
  value numeric not null,
  unit text not null,
  minimum_value numeric,
  maximum_value numeric,
  warning_minimum numeric,
  warning_maximum numeric,
  evaluation text generated always as (
    case when minimum_value is not null and value < minimum_value then 'outside'
         when maximum_value is not null and value > maximum_value then 'outside'
         when warning_minimum is not null and value < warning_minimum then 'warning'
         when warning_maximum is not null and value > warning_maximum then 'warning'
         else 'within' end
  ) stored,
  device_id uuid references resources(id),
  measured_by uuid default auth.uid(),
  measured_at timestamptz not null default now(),
  comment text
);
create index if not exists idx_measurements_resource_time on measurements(organization_id, resource_id, measured_at desc);

create table if not exists findings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_key text not null,
  inspection_id uuid references inspections(id),
  resource_id uuid not null references resources(id),
  title text not null,
  description text not null default '',
  category text,
  severity text not null check (severity in ('notice','low','medium','high','critical','immediate_danger')),
  status text not null default 'open' check(status in ('open','triaged','in_progress','verification','closed','cancelled')),
  immediate_action text,
  customer_visible boolean not null default false,
  reported_by uuid default auth.uid(),
  due_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_findings_org_open on findings(organization_id, module_key, status, severity);

create table if not exists corrective_actions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  module_key text not null,
  finding_id uuid references findings(id),
  inspection_id uuid references inspections(id),
  resource_id uuid references resources(id),
  title text not null,
  description text not null default '',
  status text not null default 'new' check(status in ('new','triaged','assigned','in_progress','waiting_material','waiting_external','verification','rejected','completed','cancelled')),
  priority text not null default 'normal' check(priority in ('low','normal','high','immediate')),
  assigned_user_id uuid,
  assigned_team_id uuid,
  external_company_id uuid,
  due_at timestamptz,
  immediate_action text,
  long_term_action text,
  estimated_cost numeric(12,2),
  actual_cost numeric(12,2),
  evidence_required boolean not null default true,
  verification_required boolean not null default false,
  completed_at timestamptz,
  verified_at timestamptz,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_actions_org_due on corrective_actions(organization_id, status, due_at);

create table if not exists action_updates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  action_id uuid not null references corrective_actions(id) on delete cascade,
  status_from text,
  status_to text,
  comment text,
  evidence jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists qualifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  validity_months integer,
  blocking boolean not null default false,
  unique(organization_id, name)
);
create table if not exists user_qualifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null,
  qualification_id uuid not null references qualifications(id) on delete cascade,
  issued_at date,
  expires_at date,
  approved_by uuid,
  document_id uuid,
  unique(user_id, qualification_id, issued_at)
);

create table if not exists stop_work_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  resource_id uuid not null references resources(id),
  finding_id uuid references findings(id),
  reason text not null,
  triggered_by uuid not null default auth.uid(),
  triggered_at timestamptz not null default now(),
  responsible_manager uuid,
  required_action text not null,
  status text not null default 'blocked' check(status in ('blocked','release_requested','released','cancelled')),
  released_by uuid,
  released_at timestamptz,
  release_comment text,
  check ((status <> 'released') or (released_by is not null and released_at is not null))
);

create table if not exists approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  decision text not null check(decision in ('approved','rejected','approved_with_reservations')),
  comment text,
  decided_by uuid not null default auth.uid(),
  decided_at timestamptz not null default now()
);

create table if not exists platform_activity_log (
  id bigint generated always as identity primary key,
  organization_id uuid not null references organizations(id) on delete cascade,
  actor_user_id uuid,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  before_value jsonb,
  after_value jsonb,
  session_id text,
  device_info text,
  client_recorded_at timestamptz,
  server_recorded_at timestamptz not null default now(),
  correlation_id uuid default gen_random_uuid()
);
create index if not exists idx_activity_org_time on platform_activity_log(organization_id, server_recorded_at desc);

-- Shared tenant membership helper. SECURITY DEFINER avoids recursive RLS checks.
create or replace function public.is_organization_member(target_org uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists(select 1 from organization_members m where m.organization_id = target_org and m.user_id = auth.uid());
$$;
create or replace function public.has_platform_permission(target_org uuid, requested_permission text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from organization_members om
    join membership_roles mr on mr.organization_member_id = om.id
    join role_permissions rp on rp.role_id = mr.role_id
    join permissions p on p.id = rp.permission_id
    where om.organization_id = target_org and om.user_id = auth.uid() and p.permission_key = requested_permission
  );
$$;

-- RLS for every tenant-owned table.
do $$
declare t text;
begin
  foreach t in array array['organization_modules','resources','inspection_templates','template_sections','template_items','inspection_schedules','inspections','inspection_answers','measurements','findings','corrective_actions','action_updates','qualifications','user_qualifications','stop_work_events','approvals','platform_activity_log']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists tenant_read on %I', t);
    execute format('create policy tenant_read on %I for select using (public.is_organization_member(organization_id))', t);
    execute format('drop policy if exists tenant_insert on %I', t);
    execute format('create policy tenant_insert on %I for insert with check (public.is_organization_member(organization_id))', t);
    execute format('drop policy if exists tenant_update on %I', t);
    execute format('create policy tenant_update on %I for update using (public.is_organization_member(organization_id)) with check (public.is_organization_member(organization_id))', t);
  end loop;
end $$;

-- Audit rows are append-only for authenticated users; no update/delete policy exists.
drop policy if exists tenant_update on platform_activity_log;
revoke update, delete on platform_activity_log from authenticated;

-- Prevent ordinary users from silently rewriting submitted/approved inspections.
create or replace function public.guard_completed_inspection_mutation()
returns trigger language plpgsql as $$
begin
  if old.status in ('submitted','approved') and new.completed_snapshot is distinct from old.completed_snapshot then
    raise exception 'Completed inspection evidence cannot be changed';
  end if;
  new.updated_at := now();
  new.sync_version := old.sync_version + 1;
  return new;
end $$;
drop trigger if exists trg_guard_completed_inspection on inspections;
create trigger trg_guard_completed_inspection before update on inspections for each row execute function public.guard_completed_inspection_mutation();

insert into platform_modules(module_key,name,description,accent_color) values
 ('cleancheck','CleanCheck','Reinigungs- und Objektkontrollen','#0ea5e9'),
 ('foodcheck','FoodCheck','Lebensmittel-Eigenkontrollen und Temperaturen','#f59e0b'),
 ('facilitycheck','FacilityCheck','Gebäude-, Anlagen- und Betreiberkontrollen','#14b8a6'),
 ('safetycheck','SafetyCheck','Sicherheitsbegehungen und Arbeitsmittelkontrollen','#ef4444'),
 ('hospitalitycheck','HospitalityCheck','Zimmerfreigaben, Housekeeping und Wellness','#8b5cf6'),
 ('sitecheck','SiteCheck','Baustellen-, Leistungs- und Abnahmedokumentation','#f97316')
on conflict(module_key) do update set name=excluded.name, description=excluded.description, accent_color=excluded.accent_color;

insert into resource_types(key,label,allowed_parent_keys) values
 ('site','Standort','{}'),('building','Gebäude','{site,project}'),('floor','Etage','{building}'),('room','Raum','{building,floor,project_section}'),
 ('area','Bereich','{site,building,floor,room,project,project_section}'),('asset','Anlage','{site,building,floor,room,area}'),('equipment','Gerät','{site,building,room,area,asset,project}'),
 ('vehicle','Fahrzeug','{site,project}'),('machine','Maschine','{site,building,area,project}'),('project','Projekt','{}'),('project_section','Bauabschnitt','{project}'),('measurement_point','Messpunkt','{room,area,asset,equipment,machine}')
on conflict(key) do nothing;

insert into permissions(permission_key,description) values
 ('modules.manage','Module aktivieren und konfigurieren'),('templates.manage','Prüfvorlagen erstellen'),('inspections.perform','Prüfungen durchführen'),('inspections.approve','Prüfungen freigeben'),
 ('findings.critical.read','Kritische Mängel sehen'),('actions.assign','Maßnahmen zuweisen'),('actions.complete','Maßnahmen abschließen'),('reports.download','Berichte herunterladen'),
 ('users.manage','Benutzer verwalten'),('assets.manage','Anlagen verwalten'),('external_companies.read','Externe Firmen sehen'),('costs.read','Kosten sehen'),('customers.read','Kundendaten sehen'),('stop_work.release','Stop-Work aufheben')
on conflict(permission_key) do nothing;

commit;
