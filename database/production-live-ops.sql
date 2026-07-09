-- CleanCheck Stage 20: Live operations, onboarding, access, report templates, material and billing foundations
-- Execute after production-qol-workflows.sql

create table if not exists public.live_mode_checks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  check_key text not null,
  status text not null default 'open',
  detail text,
  action text,
  checked_at timestamptz default now(),
  unique (organization_id, check_key)
);

create table if not exists public.onboarding_steps (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  step_key text not null,
  title text not null,
  status text not null default 'open',
  target_href text,
  completed_at timestamptz,
  completed_by uuid references public.profiles(id),
  unique (organization_id, step_key)
);

create table if not exists public.employee_invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  email text not null,
  role text not null default 'employee',
  language text not null default 'de',
  assigned_object_ids uuid[] default '{}',
  status text not null default 'invited',
  token_hash text,
  expires_at timestamptz,
  sent_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.report_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  name text not null,
  audience text not null default 'customer',
  sections jsonb not null default '[]'::jsonb,
  branding jsonb not null default '{}'::jsonb,
  is_default boolean not null default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.monthly_reports (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete set null,
  month date not null,
  status text not null default 'draft',
  summary text,
  metrics jsonb not null default '{}'::jsonb,
  generated_at timestamptz default now(),
  released_at timestamptz,
  unique (organization_id, customer_id, month)
);

create table if not exists public.defect_quotes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  defect_id uuid references public.defects(id) on delete cascade,
  title text not null,
  description text,
  net_amount numeric(12,2),
  status text not null default 'draft',
  customer_approved_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists public.material_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  object_id uuid references public.objects(id) on delete cascade,
  name text not null,
  unit text not null default 'Stück',
  stock numeric(12,2) default 0,
  reorder_at numeric(12,2) default 0,
  status text not null default 'ok',
  updated_at timestamptz default now()
);

create table if not exists public.plan_entitlements (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  plan_key text not null,
  max_objects integer not null default 5,
  max_users integer not null default 10,
  max_storage_mb integer not null default 10000,
  features jsonb not null default '[]'::jsonb,
  trial_ends_at timestamptz,
  billing_status text not null default 'trial',
  updated_at timestamptz default now(),
  unique (organization_id)
);

alter table public.live_mode_checks enable row level security;
alter table public.onboarding_steps enable row level security;
alter table public.employee_invitations enable row level security;
alter table public.report_templates enable row level security;
alter table public.monthly_reports enable row level security;
alter table public.defect_quotes enable row level security;
alter table public.material_items enable row level security;
alter table public.plan_entitlements enable row level security;

-- Policies rely on helper public.is_member_of(uuid), created by schema/supabase bootstrap.
drop policy if exists live_mode_member_select on public.live_mode_checks;
create policy live_mode_member_select on public.live_mode_checks for select using (public.is_member_of(organization_id));
drop policy if exists onboarding_member_all on public.onboarding_steps;
create policy onboarding_member_all on public.onboarding_steps for all using (public.is_member_of(organization_id)) with check (public.is_member_of(organization_id));
drop policy if exists invitations_admin_all on public.employee_invitations;
create policy invitations_admin_all on public.employee_invitations for all using (public.is_member_of(organization_id)) with check (public.is_member_of(organization_id));
drop policy if exists report_templates_member_all on public.report_templates;
create policy report_templates_member_all on public.report_templates for all using (public.is_member_of(organization_id)) with check (public.is_member_of(organization_id));
drop policy if exists monthly_reports_member_all on public.monthly_reports;
create policy monthly_reports_member_all on public.monthly_reports for all using (public.is_member_of(organization_id)) with check (public.is_member_of(organization_id));
drop policy if exists defect_quotes_member_all on public.defect_quotes;
create policy defect_quotes_member_all on public.defect_quotes for all using (public.is_member_of(organization_id)) with check (public.is_member_of(organization_id));
drop policy if exists materials_member_all on public.material_items;
create policy materials_member_all on public.material_items for all using (public.is_member_of(organization_id)) with check (public.is_member_of(organization_id));
drop policy if exists entitlements_member_select on public.plan_entitlements;
create policy entitlements_member_select on public.plan_entitlements for select using (public.is_member_of(organization_id));
