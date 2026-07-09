-- CleanCheck Stage 24: Final Polish & Operating Model
-- Optional production tables for release visibility, UX review and pilot operating cadence.

create table if not exists public.release_notes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  stage text not null,
  title text not null,
  body text not null,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.ux_review_checks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  check_key text not null,
  label text not null,
  status text not null default 'open',
  severity text not null default 'medium',
  route text,
  notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (organization_id, check_key)
);

create table if not exists public.pilot_operating_cadence (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations(id) on delete cascade,
  week_number integer not null,
  objective text not null,
  success_metric text not null,
  review_due_at date,
  status text not null default 'planned',
  created_at timestamptz not null default now()
);

alter table public.release_notes enable row level security;
alter table public.ux_review_checks enable row level security;
alter table public.pilot_operating_cadence enable row level security;

drop policy if exists "release_notes_member_read" on public.release_notes;
create policy "release_notes_member_read" on public.release_notes for select using (public.is_member_of(organization_id) or public.is_platform_admin());

drop policy if exists "ux_review_member_read" on public.ux_review_checks;
create policy "ux_review_member_read" on public.ux_review_checks for select using (public.is_member_of(organization_id) or public.is_platform_admin());

drop policy if exists "pilot_cadence_member_read" on public.pilot_operating_cadence;
create policy "pilot_cadence_member_read" on public.pilot_operating_cadence for select using (public.is_member_of(organization_id) or public.is_platform_admin());
