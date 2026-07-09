-- CleanCheck Stage 19: QoL / workflow / operational hardening
-- Run after production-readiness.sql

create table if not exists public.idempotency_keys (
  key text primary key,
  organization_id uuid,
  scope text not null,
  request_hash text not null,
  response jsonb,
  created_at timestamptz default now(),
  expires_at timestamptz default now() + interval '15 minutes'
);

create table if not exists public.background_jobs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid,
  type text not null,
  status text not null default 'queued',
  payload jsonb not null default '{}'::jsonb,
  attempts int not null default 0,
  last_error text,
  scheduled_for timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.data_subject_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid,
  request_type text not null check (request_type in ('export','delete','rectify','restrict','archive')),
  subject_type text not null,
  subject_id text not null,
  status text not null default 'new',
  notes text,
  reviewed_by uuid,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.subscription_limits (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid unique,
  plan text not null default 'starter',
  max_objects int not null default 5,
  max_users int not null default 8,
  max_storage_mb int not null default 5000,
  features jsonb not null default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.idempotency_keys enable row level security;
alter table public.background_jobs enable row level security;
alter table public.data_subject_requests enable row level security;
alter table public.subscription_limits enable row level security;

drop policy if exists idempotency_member_access on public.idempotency_keys;
create policy idempotency_member_access on public.idempotency_keys
  for all using (organization_id is null or public.is_member_of(organization_id))
  with check (organization_id is null or public.is_member_of(organization_id));

drop policy if exists background_jobs_member_access on public.background_jobs;
create policy background_jobs_member_access on public.background_jobs
  for all using (organization_id is null or public.is_member_of(organization_id))
  with check (organization_id is null or public.is_member_of(organization_id));

drop policy if exists dsr_member_access on public.data_subject_requests;
create policy dsr_member_access on public.data_subject_requests
  for all using (organization_id is null or public.is_member_of(organization_id))
  with check (organization_id is null or public.is_member_of(organization_id));

drop policy if exists subscription_limits_member_access on public.subscription_limits;
create policy subscription_limits_member_access on public.subscription_limits
  for all using (organization_id is null or public.is_member_of(organization_id))
  with check (organization_id is null or public.is_member_of(organization_id));
