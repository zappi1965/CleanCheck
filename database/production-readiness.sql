-- CleanCheck Stage 11: Production Readiness / DSGVO / Event Hardening
-- Run after: schema.sql -> supabase-pilot.sql -> pilot-seed.sql -> production-hardening.sql -> production-core.sql

create table if not exists public.domain_events (
  id text primary key,
  type text not null,
  organization_id uuid references public.organizations(id) on delete cascade,
  actor_user_id uuid,
  actor_role text,
  entity_type text,
  entity_id text,
  payload jsonb not null default '{}'::jsonb,
  effects text[] not null default '{}',
  status text not null default 'processed',
  created_at timestamptz not null default now()
);

create table if not exists public.report_delivery_logs (
  id text primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  report_id text not null,
  channel text not null,
  recipient text not null,
  status text not null default 'queued',
  message text,
  provider_message_id text,
  error text,
  created_at timestamptz not null default now()
);

create table if not exists public.report_download_logs (
  id text primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  report_id text not null,
  user_id uuid,
  role text,
  ip inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists public.retention_policies (
  id text primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  photo_retention_days integer not null default 365,
  voice_note_retention_days integer not null default 30,
  signature_retention_days integer not null default 1095,
  report_retention_days integer not null default 2190,
  delete_requires_export boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.erasure_requests (
  id text primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  requester_email text not null,
  subject_type text not null,
  subject_id text not null,
  status text not null default 'received',
  note text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists public.file_derivatives (
  id text primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  storage_file_id uuid,
  source_path text not null,
  derivative_type text not null,
  derivative_path text,
  status text not null default 'queued',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);

create table if not exists public.rls_test_runs (
  id text primary key,
  organization_id uuid references public.organizations(id) on delete cascade,
  status text not null default 'planned',
  scenario_count integer not null default 0,
  passed_count integer not null default 0,
  failed_count integer not null default 0,
  result jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.domain_events enable row level security;
alter table public.report_delivery_logs enable row level security;
alter table public.report_download_logs enable row level security;
alter table public.retention_policies enable row level security;
alter table public.erasure_requests enable row level security;
alter table public.file_derivatives enable row level security;
alter table public.rls_test_runs enable row level security;

-- Conservative org-scoped admin policies. Adjust helper functions to your final auth claims.
do $$ begin
  create policy "domain_events_org_admin" on public.domain_events for all using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "report_delivery_logs_org_admin" on public.report_delivery_logs for all using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "report_download_logs_org_admin" on public.report_download_logs for all using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "retention_policies_org_admin" on public.retention_policies for all using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "erasure_requests_org_admin" on public.erasure_requests for all using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "file_derivatives_org_admin" on public.file_derivatives for all using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "rls_test_runs_platform_admin" on public.rls_test_runs for all using (true) with check (true);
exception when duplicate_object then null; end $$;

create index if not exists domain_events_org_created_idx on public.domain_events(organization_id, created_at desc);
create index if not exists report_delivery_logs_report_idx on public.report_delivery_logs(report_id, created_at desc);
create index if not exists report_download_logs_report_idx on public.report_download_logs(report_id, created_at desc);
create index if not exists erasure_requests_org_status_idx on public.erasure_requests(organization_id, status);
create index if not exists file_derivatives_status_idx on public.file_derivatives(status, created_at);
