-- CleanCheck Stage 7 Production Hardening
-- Run after schema.sql, supabase-pilot.sql and pilot-seed.sql.

create table if not exists email_delivery_logs (
  id uuid primary key default gen_random_uuid(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete cascade,
  recipient text not null,
  subject text not null,
  event_type text not null default 'manual',
  provider text not null default 'demo-log',
  status text not null default 'queued',
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists qr_scan_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  object_id uuid references objects(id) on delete set null,
  shift_id uuid references shifts(id) on delete set null,
  qr_code_id uuid references qr_codes(id) on delete set null,
  scanned_by uuid references profiles(id) on delete set null,
  result text not null default 'accepted',
  error_message text,
  user_agent text,
  ip_address inet,
  created_at timestamptz not null default now()
);

create table if not exists report_deliveries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  report_id uuid references reports(id) on delete cascade,
  recipient text not null,
  channel text not null default 'email',
  status text not null default 'queued',
  sent_at timestamptz,
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists role_access_test_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  executed_by uuid references profiles(id) on delete set null,
  mode text not null default 'manual',
  result jsonb not null default '{}'::jsonb,
  pass_count int not null default 0,
  fail_count int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists file_retention_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  storage_file_id uuid references storage_files(id) on delete cascade,
  action text not null check (action in ('archive','delete','review')),
  due_at timestamptz not null,
  status text not null default 'scheduled',
  warning_acknowledged boolean not null default false,
  created_at timestamptz not null default now()
);

alter table email_delivery_logs enable row level security;
alter table qr_scan_events enable row level security;
alter table report_deliveries enable row level security;
alter table role_access_test_runs enable row level security;
alter table file_retention_jobs enable row level security;

drop policy if exists email_delivery_logs_org_admin on email_delivery_logs;
create policy email_delivery_logs_org_admin on email_delivery_logs
  for all using (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin','team_lead')))
  with check (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin','team_lead')));

drop policy if exists qr_scan_events_org on qr_scan_events;
create policy qr_scan_events_org on qr_scan_events
  for all using (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true))
  with check (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true));

drop policy if exists report_deliveries_org on report_deliveries;
create policy report_deliveries_org on report_deliveries
  for all using (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin','team_lead')))
  with check (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin','team_lead')));

drop policy if exists role_access_test_runs_org_admin on role_access_test_runs;
create policy role_access_test_runs_org_admin on role_access_test_runs
  for all using (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin')))
  with check (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin')));

drop policy if exists file_retention_jobs_org_admin on file_retention_jobs;
create policy file_retention_jobs_org_admin on file_retention_jobs
  for all using (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin')))
  with check (organization_id in (select organization_id from organization_members where user_id = auth.uid() and active = true and role in ('platform_admin','service_admin')));
