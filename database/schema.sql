-- CleanCheck / ObjektCheck MVP Datenmodell
-- Ziel: echte Mandantenfähigkeit, Rollen, RLS-Vorbereitung und spätere Supabase/Postgres-Implementierung.
-- Arbeitstitel: Vor echtem Launch Markenprüfung durchführen.

create extension if not exists "uuid-ossp";

create type organization_type as enum ('platform', 'cleaning_company', 'customer', 'property_manager');
create type member_role as enum ('platform_admin', 'service_admin', 'team_lead', 'employee', 'customer', 'property_manager');
create type shift_status as enum ('planned', 'started', 'paused', 'completed', 'waiting_approval', 'overdue', 'cancelled');
create type defect_priority as enum ('low', 'medium', 'high');
create type defect_status as enum ('new', 'seen', 'in_progress', 'question', 'done', 'rejected');
create type photo_type as enum ('general', 'before', 'after', 'defect');
create type report_status as enum ('draft', 'created', 'waiting_approval', 'approved', 'sent', 'archived');
create type notification_channel as enum ('email', 'push', 'whatsapp', 'sms', 'in_app');
create type lead_status as enum ('new', 'contacted', 'demo_scheduled', 'offer_sent', 'won', 'lost');

create table organizations (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  name text not null,
  type organization_type not null default 'cleaning_company',
  branding jsonb not null default '{}',
  settings jsonb not null default '{}',
  subscription_plan text not null default 'Starter',
  subscription_status text not null default 'trial',
  trial_start timestamptz default now(),
  trial_end timestamptz,
  billing_email text,
  max_objects int not null default 5,
  max_users int not null default 3,
  max_storage_mb int not null default 5000,
  max_ai_requests_per_month int not null default 100,
  payment_provider_customer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key,
  external_id text unique,
  full_name text not null,
  email text not null unique,
  default_language text not null default 'de',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table organization_members (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role member_role not null,
  object_ids uuid[] not null default '{}',
  permissions jsonb not null default '{}',
  active boolean not null default true,
  unique(organization_id, user_id)
);

create table roles (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  key text not null,
  label text not null,
  description text
);

create table permissions (
  id uuid primary key default uuid_generate_v4(),
  role_id uuid references roles(id) on delete cascade,
  key text not null,
  enabled boolean not null default true,
  scope jsonb not null default '{}'
);

create table customers (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  contact_name text,
  email text,
  phone text,
  status text not null default 'active',
  settings jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table objects (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  name text not null,
  address text,
  type text not null,
  active boolean not null default true,
  qr_code_token text not null unique,
  photo_visibility_setting text not null default 'approved_only',
  gps_required boolean not null default false,
  signature_required boolean not null default false,
  settings jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table object_areas (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  active boolean not null default true
);

create table checklists (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid references objects(id) on delete cascade,
  name text not null,
  frequency text not null default 'daily',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table checklist_tasks (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  checklist_id uuid not null references checklists(id) on delete cascade,
  area_id uuid references object_areas(id) on delete set null,
  title text not null,
  description text,
  frequency text not null default 'daily',
  estimated_minutes int,
  required boolean not null default true,
  photo_mode text not null default 'optional',
  min_photos int not null default 0,
  before_photo_required boolean not null default false,
  after_photo_required boolean not null default false,
  allow_voice_note boolean not null default true,
  allow_defect boolean not null default true,
  customer_photo_visible boolean not null default false,
  sort_order int not null default 0,
  active boolean not null default true
);

create table schedules (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  checklist_id uuid not null references checklists(id),
  recurrence_rule text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  active boolean not null default true
);

create table assignments (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  user_id uuid not null references profiles(id),
  role text not null default 'employee',
  valid_from date default current_date,
  valid_until date
);

create table shifts (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  assigned_employee_id uuid references profiles(id),
  schedule_id uuid references schedules(id),
  checklist_id uuid references checklists(id),
  scheduled_start timestamptz not null,
  scheduled_end timestamptz,
  actual_start timestamptz,
  actual_end timestamptz,
  status shift_status not null default 'planned',
  progress int not null default 0,
  requires_gps boolean not null default false,
  requires_signature boolean not null default false,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table shift_tasks (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  checklist_task_id uuid not null references checklist_tasks(id),
  completed boolean not null default false,
  completed_at timestamptz,
  completed_by uuid references profiles(id),
  note text,
  sync_status text not null default 'synced'
);

create table qr_codes (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid not null references objects(id) on delete cascade,
  token text not null unique,
  active boolean not null default true,
  last_scanned_at timestamptz,
  created_at timestamptz not null default now()
);

create table checkins (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  user_id uuid not null references profiles(id),
  type text not null check (type in ('checkin', 'checkout', 'pause_start', 'pause_end')),
  timestamp timestamptz not null default now(),
  gps_lat numeric,
  gps_lng numeric,
  gps_status text not null default 'not_requested',
  ip_address inet,
  user_agent text
);

create table storage_files (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  bucket text not null,
  path text not null,
  file_type text not null,
  size_bytes bigint not null default 0,
  visibility text not null default 'internal',
  status text not null default 'active',
  retention_until date,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table photos (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  task_id uuid references shift_tasks(id) on delete set null,
  area_id uuid references object_areas(id) on delete set null,
  type photo_type not null default 'general',
  storage_file_id uuid references storage_files(id) on delete set null,
  url text,
  timestamp timestamptz not null default now(),
  gps_lat numeric,
  gps_lng numeric,
  uploaded_by uuid references profiles(id),
  visible_to_customer boolean not null default false,
  ai_description text,
  sync_status text not null default 'synced'
);

create table voice_notes (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  task_id uuid references shift_tasks(id) on delete set null,
  storage_file_id uuid references storage_files(id) on delete set null,
  transcript text,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table defects (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid references shifts(id) on delete set null,
  object_id uuid not null references objects(id) on delete cascade,
  area_id uuid references object_areas(id) on delete set null,
  title text not null,
  description text,
  priority defect_priority not null default 'medium',
  status defect_status not null default 'new',
  reported_by uuid references profiles(id),
  visible_to_customer boolean not null default true,
  potential_extra_service boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table defect_comments (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  defect_id uuid not null references defects(id) on delete cascade,
  author_id uuid references profiles(id),
  body text not null,
  visibility text not null default 'customer_visible',
  created_at timestamptz not null default now()
);

create table defect_status_history (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  defect_id uuid not null references defects(id) on delete cascade,
  old_status defect_status,
  new_status defect_status not null,
  changed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table customer_ratings (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  customer_id uuid references customers(id),
  rating int not null check (rating between 1 and 5),
  comment text,
  visibility text not null default 'internal_only',
  created_at timestamptz not null default now()
);

create table reports (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  status report_status not null default 'draft',
  storage_file_id uuid references storage_files(id),
  summary text,
  customer_visible boolean not null default false,
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  sent_at timestamptz
);

create table report_approvals (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  report_id uuid not null references reports(id) on delete cascade,
  approver_id uuid references profiles(id),
  status text not null,
  note text,
  created_at timestamptz not null default now()
);

create table notifications (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references profiles(id),
  channel notification_channel not null,
  event_type text not null,
  title text not null,
  body text,
  status text not null default 'pending',
  provider_response jsonb,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create table notification_preferences (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references profiles(id),
  event_type text not null,
  channels notification_channel[] not null default '{email,in_app}',
  enabled boolean not null default true
);

create table signatures (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid not null references organizations(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  storage_file_id uuid references storage_files(id),
  signed_by uuid references profiles(id),
  signed_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  actor_user_id uuid references profiles(id),
  actor_role text,
  action_type text not null,
  entity_type text not null,
  entity_id uuid,
  entity_external_id text,
  before_value jsonb,
  after_value jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create table ai_suggestions (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  type text not null,
  entity_type text,
  entity_id uuid,
  input_summary text,
  suggestion jsonb not null,
  status text not null default 'needs_review',
  reviewed_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table subscriptions (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  plan_name text not null,
  status text not null,
  current_usage jsonb not null default '{}',
  upgrade_required boolean not null default false,
  invoices jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table storage_usage (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  photos_bytes bigint not null default 0,
  voice_notes_bytes bigint not null default 0,
  reports_bytes bigint not null default 0,
  signatures_bytes bigint not null default 0,
  other_bytes bigint not null default 0,
  calculated_at timestamptz not null default now()
);

create table escalations (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  type text not null,
  object_id uuid references objects(id),
  shift_id uuid references shifts(id),
  affected_user_id uuid references profiles(id),
  priority text not null default 'info',
  status text not null default 'open',
  due_at timestamptz,
  assigned_user_id uuid references profiles(id),
  notification_sent boolean not null default false,
  comment text,
  created_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  object_id uuid references objects(id),
  shift_id uuid references shifts(id),
  defect_id uuid references defects(id),
  author_id uuid references profiles(id),
  type text not null default 'general',
  body text not null,
  visibility text not null default 'internal',
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create table support_tickets (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  requester_id uuid references profiles(id),
  title text not null,
  status text not null default 'open',
  priority text not null default 'normal',
  created_at timestamptz not null default now()
);

create table leads (
  id uuid primary key default uuid_generate_v4(),
  external_id text unique,
  organization_id uuid references organizations(id) on delete set null,
  name text not null,
  company text not null,
  email text not null,
  phone text,
  industry text,
  role text,
  objects_count int,
  employees_count int,
  desired_features text[] not null default '{}',
  message text,
  privacy_accepted boolean not null default false,
  status lead_status not null default 'new',
  notes text,
  demo_date date,
  converted_organization_id uuid references organizations(id),
  created_at timestamptz not null default now()
);

create table imports (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  type text not null,
  storage_file_id uuid references storage_files(id),
  mapping jsonb not null default '{}',
  status text not null default 'uploaded',
  errors jsonb not null default '[]',
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table exports (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid not null references organizations(id) on delete cascade,
  type text not null,
  filters jsonb not null default '{}',
  storage_file_id uuid references storage_files(id),
  status text not null default 'pending',
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table templates (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  type text not null,
  name text not null,
  data jsonb not null,
  public_template boolean not null default false,
  created_at timestamptz not null default now()
);

create table settings (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references organizations(id) on delete cascade,
  key text not null,
  value jsonb not null,
  unique(organization_id, key)
);

-- RLS-Grundstruktur
alter table organizations enable row level security;
alter table organization_members enable row level security;
alter table customers enable row level security;
alter table objects enable row level security;
alter table object_areas enable row level security;
alter table checklists enable row level security;
alter table checklist_tasks enable row level security;
alter table shifts enable row level security;
alter table shift_tasks enable row level security;
alter table photos enable row level security;
alter table defects enable row level security;
alter table reports enable row level security;
alter table audit_logs enable row level security;
alter table leads enable row level security;

-- Beispiel-Policy: Nutzer sehen nur Daten ihrer Organisation.
-- In Supabase auth.uid() aktivieren und an profiles.id koppeln.
create policy "members can read own organization objects" on objects
  for select using (
    exists (
      select 1 from organization_members m
      where m.organization_id = objects.organization_id
        and m.user_id = auth.uid()
        and m.active = true
    )
  );

create policy "employees can read assigned shifts" on shifts
  for select using (
    assigned_employee_id = auth.uid()
    or exists (
      select 1 from organization_members m
      where m.organization_id = shifts.organization_id
        and m.user_id = auth.uid()
        and m.role in ('service_admin', 'team_lead', 'platform_admin', 'property_manager', 'customer')
        and m.active = true
    )
  );

create policy "organization admins can manage leads" on leads
  for all using (
    exists (
      select 1 from organization_members m
      where m.user_id = auth.uid()
        and m.role in ('platform_admin', 'service_admin')
        and m.active = true
    )
  );

-- Weitere Policies pro Tabelle ergänzen: customer object access, photo visibility, report approval, audit-log admin only.
