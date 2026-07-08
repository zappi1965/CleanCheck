-- Stage 10: Production Core + Vor-Ort-Unterschrift auf Gerät
-- Nach schema.sql, supabase-pilot.sql, pilot-seed.sql und production-hardening.sql ausführen.

alter table signatures add column if not exists signer_name text;
alter table signatures add column if not exists signer_role text not null default 'employee';
alter table signatures add column if not exists signature_method text not null default 'drawn_on_device';
alter table signatures add column if not exists image_url text;
alter table signatures add column if not exists device_label text;
alter table signatures add column if not exists consent_text text;
alter table signatures add column if not exists location_status text not null default 'not_requested';
alter table signatures add column if not exists ip_address inet;
alter table signatures add column if not exists user_agent text;
create index if not exists idx_signatures_shift_signed_at on signatures(shift_id, signed_at desc);

create table if not exists core_events (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  actor_user_id uuid references profiles(id),
  actor_role text,
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  entity_external_id text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_core_events_org_created on core_events(organization_id, created_at desc);
create index if not exists idx_core_events_entity on core_events(entity_type, entity_external_id);

create table if not exists production_readiness_runs (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  mode text not null,
  score integer not null default 0,
  checks jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table shift_tasks add column if not exists proof_note text;
alter table shift_tasks add column if not exists updated_by uuid references profiles(id);
alter table checkins add column if not exists location_status text default 'not_requested';
alter table checkins add column if not exists without_qr_reason text;

-- RLS-Grundregeln für neu ergänzte Tabellen
alter table core_events enable row level security;
alter table production_readiness_runs enable row level security;

drop policy if exists core_events_org_members on core_events;
create policy core_events_org_members on core_events
for select using (organization_id in (select organization_id from organization_members where user_id = auth.uid()));

drop policy if exists production_readiness_org_members on production_readiness_runs;
create policy production_readiness_org_members on production_readiness_runs
for select using (organization_id in (select organization_id from organization_members where user_id = auth.uid()));
