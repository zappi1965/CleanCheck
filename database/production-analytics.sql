-- CleanCheck Stage 25: First-party Analytics & Heatmap
-- DSGVO-schonend: keine Session-Replays, keine Formularinhalte, nur aggregierte Nutzungsdaten.

create table if not exists public.analytics_events (
  id text primary key,
  organization_id uuid null references public.organizations(id) on delete cascade,
  event_type text not null check (event_type in ('page_view', 'page_leave', 'button_click', 'link_click', 'scroll_depth', 'workflow_step')),
  route text not null,
  label text null,
  target text null,
  session_hash text not null,
  user_role text null,
  viewport text not null default 'desktop',
  consent text not null default 'product_analytics',
  x integer null,
  y integer null,
  scroll_depth integer null,
  duration_ms integer null,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_org_created_idx on public.analytics_events(organization_id, created_at desc);
create index if not exists analytics_events_route_idx on public.analytics_events(route, event_type);
create index if not exists analytics_events_label_idx on public.analytics_events(label) where label is not null;

create table if not exists public.analytics_retention_policies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid null references public.organizations(id) on delete cascade,
  event_retention_days integer not null default 180,
  heatmap_retention_days integer not null default 90,
  landingpage_requires_consent boolean not null default true,
  session_replay_enabled boolean not null default false,
  form_content_capture_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.analytics_events enable row level security;
alter table public.analytics_retention_policies enable row level security;

drop policy if exists "analytics_events_member_read" on public.analytics_events;
create policy "analytics_events_member_read" on public.analytics_events
  for select using (
    organization_id is null
    or public.is_platform_admin()
    or public.is_member_of(organization_id)
  );

drop policy if exists "analytics_events_service_insert" on public.analytics_events;
create policy "analytics_events_service_insert" on public.analytics_events
  for insert with check (
    organization_id is null
    or public.is_platform_admin()
    or public.is_member_of(organization_id)
  );

drop policy if exists "analytics_retention_member_read" on public.analytics_retention_policies;
create policy "analytics_retention_member_read" on public.analytics_retention_policies
  for select using (
    organization_id is null
    or public.is_platform_admin()
    or public.is_member_of(organization_id)
  );
