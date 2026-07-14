-- CleanCheck V2.1 production/pilot hardening
-- Apply after schema.sql, supabase-pilot.sql, production-hardening.sql and 20260714_modular_platform.sql.
-- Purpose: remove permissive pilot policies, enforce RLS on private evidence and make views respect caller policies.

begin;

alter table if exists storage_files add column if not exists metadata jsonb not null default '{}'::jsonb;
alter table if exists storage_files enable row level security;

create or replace function public.cc_is_org_member(target_org uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from organization_members m
    where m.user_id = auth.uid()
      and m.active = true
      and (m.organization_id = target_org or m.role::text = 'platform_admin')
  );
$$;

create or replace function public.cc_has_org_role(target_org uuid, allowed_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from organization_members m
    where m.user_id = auth.uid()
      and m.active = true
      and m.role::text = any(allowed_roles)
      and (m.organization_id = target_org or m.role::text = 'platform_admin')
  );
$$;

create or replace function public.cc_storage_path_org(object_name text)
returns uuid
language plpgsql
immutable
set search_path = public
as $$
declare parsed uuid;
begin
  begin
    parsed := nullif(split_part(object_name, '/', 1), '')::uuid;
  exception when invalid_text_representation then
    return null;
  end;
  return parsed;
end;
$$;

-- Views must evaluate RLS as the authenticated caller, not as the view owner.
do $$
begin
  if to_regclass('public.pilot_shifts') is not null then execute 'alter view public.pilot_shifts set (security_invoker = true)'; end if;
  if to_regclass('public.pilot_shift_tasks') is not null then execute 'alter view public.pilot_shift_tasks set (security_invoker = true)'; end if;
  if to_regclass('public.pilot_defects') is not null then execute 'alter view public.pilot_defects set (security_invoker = true)'; end if;
  if to_regclass('public.pilot_photos') is not null then execute 'alter view public.pilot_photos set (security_invoker = true)'; end if;
  if to_regclass('public.pilot_reports') is not null then execute 'alter view public.pilot_reports set (security_invoker = true)'; end if;
end $$;

-- Remove the former bucket-wide read policy.
drop policy if exists "cleancheck storage service read" on storage.objects;
drop policy if exists "cleancheck member storage read" on storage.objects;
drop policy if exists "cleancheck member storage insert" on storage.objects;
drop policy if exists "cleancheck owner storage update" on storage.objects;
drop policy if exists "cleancheck owner storage delete" on storage.objects;

-- Storage paths are organizationId/shiftId/random-file.ext.
create policy "cleancheck member storage read" on storage.objects
for select to authenticated
using (
  bucket_id in ('photos','voice-notes','signatures','reports')
  and public.cc_is_org_member(public.cc_storage_path_org(name))
);

create policy "cleancheck member storage insert" on storage.objects
for insert to authenticated
with check (
  bucket_id in ('photos','voice-notes','signatures','reports')
  and public.cc_is_org_member(public.cc_storage_path_org(name))
  and owner_id = auth.uid()::text
);

create policy "cleancheck owner storage update" on storage.objects
for update to authenticated
using (
  bucket_id in ('photos','voice-notes','signatures','reports')
  and owner_id = auth.uid()::text
  and public.cc_is_org_member(public.cc_storage_path_org(name))
)
with check (
  bucket_id in ('photos','voice-notes','signatures','reports')
  and owner_id = auth.uid()::text
  and public.cc_is_org_member(public.cc_storage_path_org(name))
);

create policy "cleancheck owner storage delete" on storage.objects
for delete to authenticated
using (
  bucket_id in ('photos','voice-notes','signatures','reports')
  and (
    owner_id = auth.uid()::text
    or public.cc_has_org_role(public.cc_storage_path_org(name), array['platform_admin','service_admin'])
  )
);

-- Authentication bootstrap and tenant membership policies.
alter table if exists profiles enable row level security;
alter table if exists organizations enable row level security;
alter table if exists organization_members enable row level security;

drop policy if exists profiles_self_or_org_admin_select on profiles;
drop policy if exists profiles_self_update on profiles;
create policy profiles_self_or_org_admin_select on profiles
for select to authenticated
using (
  id = auth.uid()
  or exists (
    select 1 from organization_members target
    where target.user_id = profiles.id
      and target.active = true
      and public.cc_has_org_role(target.organization_id, array['platform_admin','service_admin','team_lead'])
  )
);
create policy profiles_self_update on profiles
for update to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists organizations_member_select on organizations;
create policy organizations_member_select on organizations
for select to authenticated
using (public.cc_is_org_member(id));

drop policy if exists organization_members_self_or_admin_select on organization_members;
drop policy if exists organization_members_admin_write on organization_members;
create policy organization_members_self_or_admin_select on organization_members
for select to authenticated
using (
  user_id = auth.uid()
  or public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead'])
);
create policy organization_members_admin_write on organization_members
for all to authenticated
using (public.cc_has_org_role(organization_id, array['platform_admin','service_admin']))
with check (public.cc_has_org_role(organization_id, array['platform_admin','service_admin']));

-- Customer ratings remain internal and tenant-scoped.
alter table if exists customer_ratings enable row level security;
drop policy if exists customer_ratings_tenant_select on customer_ratings;
drop policy if exists customer_ratings_customer_insert on customer_ratings;
create policy customer_ratings_tenant_select on customer_ratings
for select to authenticated
using (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']));
create policy customer_ratings_customer_insert on customer_ratings
for insert to authenticated
with check (
  public.cc_has_org_role(organization_id, array['platform_admin','service_admin','customer','property_manager'])
  and exists (select 1 from shifts s where s.id = customer_ratings.shift_id and s.organization_id = customer_ratings.organization_id)
  and visibility = 'internal_only'
);

-- Notifications and setup runs cannot cross tenant boundaries.
alter table if exists notifications enable row level security;
drop policy if exists notifications_tenant_select on notifications;
drop policy if exists notifications_manager_insert on notifications;
create policy notifications_tenant_select on notifications
for select to authenticated
using (public.cc_is_org_member(organization_id) and (user_id is null or user_id = auth.uid() or public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead'])));
create policy notifications_manager_insert on notifications
for insert to authenticated
with check (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']));

alter table if exists setup_wizard_runs enable row level security;
drop policy if exists setup_wizard_runs_tenant_access on setup_wizard_runs;
create policy setup_wizard_runs_tenant_access on setup_wizard_runs
for all to authenticated
using (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']))
with check (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']));

-- Private file metadata follows the same tenant boundary. Customers only receive explicitly released rows.
drop policy if exists storage_files_tenant_select on storage_files;
drop policy if exists storage_files_tenant_insert on storage_files;
drop policy if exists storage_files_tenant_update on storage_files;
drop policy if exists storage_files_tenant_delete on storage_files;
create policy storage_files_tenant_select on storage_files
for select to authenticated
using (
  public.cc_is_org_member(organization_id)
  and (
    not public.cc_has_org_role(organization_id, array['customer','property_manager'])
    or visibility in ('customer','public')
  )
);
create policy storage_files_tenant_insert on storage_files
for insert to authenticated
with check (
  public.cc_is_org_member(organization_id)
  and created_by = auth.uid()
  and bucket in ('photos','voice-notes','signatures','reports')
);
create policy storage_files_tenant_update on storage_files
for update to authenticated
using (created_by = auth.uid() or public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']))
with check (public.cc_is_org_member(organization_id));
create policy storage_files_tenant_delete on storage_files
for delete to authenticated
using (created_by = auth.uid() or public.cc_has_org_role(organization_id, array['platform_admin','service_admin']));

-- Core write policies. Existing narrow select policies remain; duplicate policy names are replaced explicitly.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'customers','objects','object_areas','checklists','checklist_tasks','shifts','shift_tasks',
    'checkins','photos','defects','reports','notifications','settings'
  ] loop
    execute format('alter table %I enable row level security', table_name);
  end loop;
end $$;

-- Employees may write only evidence for their own assigned shift; managers may operate within their organization.
drop policy if exists shifts_org_manager_write on shifts;
create policy shifts_org_manager_write on shifts
for all to authenticated
using (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']))
with check (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']));

drop policy if exists shift_tasks_assignee_write on shift_tasks;
create policy shift_tasks_assignee_write on shift_tasks
for update to authenticated
using (
  exists (
    select 1 from shifts s
    where s.id = shift_tasks.shift_id
      and s.organization_id = shift_tasks.organization_id
      and (s.assigned_employee_id = auth.uid() or public.cc_has_org_role(s.organization_id, array['platform_admin','service_admin','team_lead']))
      and s.status in ('planned','started','paused')
  )
)
with check (public.cc_is_org_member(organization_id));

drop policy if exists checkins_assignee_insert on checkins;
create policy checkins_assignee_insert on checkins
for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from shifts s
    where s.id = checkins.shift_id
      and s.organization_id = checkins.organization_id
      and (s.assigned_employee_id = auth.uid() or public.cc_has_org_role(s.organization_id, array['platform_admin','service_admin','team_lead']))
  )
);

drop policy if exists photos_assignee_select on photos;
create policy photos_assignee_select on photos
for select to authenticated
using (
  public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead'])
  or uploaded_by = auth.uid()
  or (
    visible_to_customer = true
    and public.cc_has_org_role(organization_id, array['customer','property_manager'])
  )
);

drop policy if exists photos_assignee_insert on photos;
create policy photos_assignee_insert on photos
for insert to authenticated
with check (
  uploaded_by = auth.uid()
  and exists (
    select 1 from shifts s
    where s.id = photos.shift_id
      and s.organization_id = photos.organization_id
      and (s.assigned_employee_id = auth.uid() or public.cc_has_org_role(s.organization_id, array['platform_admin','service_admin','team_lead']))
      and s.status in ('planned','started','paused')
  )
);

drop policy if exists defects_org_select on defects;
create policy defects_org_select on defects
for select to authenticated
using (
  public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead'])
  or reported_by = auth.uid()
  or (visible_to_customer = true and public.cc_has_org_role(organization_id, array['customer','property_manager']))
);

drop policy if exists defects_assignee_insert on defects;
create policy defects_assignee_insert on defects
for insert to authenticated
with check (
  reported_by = auth.uid()
  and public.cc_is_org_member(organization_id)
  and (
    shift_id is null
    or exists (
      select 1 from shifts s
      where s.id = defects.shift_id
        and s.organization_id = defects.organization_id
        and (s.assigned_employee_id = auth.uid() or public.cc_has_org_role(s.organization_id, array['platform_admin','service_admin','team_lead']))
    )
  )
);

drop policy if exists defects_manager_update on defects;
create policy defects_manager_update on defects
for update to authenticated
using (reported_by = auth.uid() or public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']))
with check (public.cc_is_org_member(organization_id));

drop policy if exists reports_org_select on reports;
create policy reports_org_select on reports
for select to authenticated
using (
  public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead'])
  or (customer_visible = true and public.cc_has_org_role(organization_id, array['customer','property_manager']))
  or exists (select 1 from shifts s where s.id = reports.shift_id and s.assigned_employee_id = auth.uid())
);

drop policy if exists reports_manager_write on reports;
create policy reports_manager_write on reports
for all to authenticated
using (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']))
with check (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']));

-- Audit is append-only; users can never alter history after insert.
alter table audit_logs enable row level security;
drop policy if exists audit_logs_admin_select on audit_logs;
drop policy if exists audit_logs_member_insert on audit_logs;
create policy audit_logs_admin_select on audit_logs
for select to authenticated
using (public.cc_has_org_role(organization_id, array['platform_admin','service_admin','team_lead']));
create policy audit_logs_member_insert on audit_logs
for insert to authenticated
with check (public.cc_is_org_member(organization_id) and actor_user_id = auth.uid());
revoke update, delete on audit_logs from authenticated;

-- Defensive indexes for the most frequent tenant and workflow filters.
create index if not exists idx_storage_files_org_bucket_path on storage_files(organization_id, bucket, path);
create index if not exists idx_members_org_user_active on organization_members(organization_id, user_id, active);
create index if not exists idx_shifts_org_assignee_status on shifts(organization_id, assigned_employee_id, status);
create index if not exists idx_defects_org_status_updated on defects(organization_id, status, updated_at desc);
create index if not exists idx_reports_org_visible_status on reports(organization_id, customer_visible, status);

-- Signature evidence columns and tenant-safe policies.
alter table if exists signatures add column if not exists signature_hash text;
alter table if exists signatures add column if not exists report_external_id text;
alter table if exists signatures add column if not exists snapshot_external_id text;
alter table if exists signatures enable row level security;
create index if not exists idx_signatures_org_shift_signed on signatures(organization_id, shift_id, signed_at desc);

drop policy if exists signatures_tenant_select on signatures;
drop policy if exists signatures_assignee_insert on signatures;
create policy signatures_tenant_select on signatures
for select to authenticated
using (
  public.cc_is_org_member(organization_id)
  and exists (
    select 1 from shifts s
    where s.id = signatures.shift_id
      and s.organization_id = signatures.organization_id
      and (
        s.assigned_employee_id = auth.uid()
        or public.cc_has_org_role(s.organization_id, array['platform_admin','service_admin','team_lead','customer','property_manager'])
      )
  )
);
create policy signatures_assignee_insert on signatures
for insert to authenticated
with check (
  signed_by = auth.uid()
  and public.cc_is_org_member(organization_id)
  and exists (
    select 1 from shifts s
    where s.id = signatures.shift_id
      and s.organization_id = signatures.organization_id
      and s.status in ('planned','started','paused','waiting_approval')
      and (
        s.assigned_employee_id = auth.uid()
        or public.cc_has_org_role(s.organization_id, array['platform_admin','service_admin','team_lead','customer','property_manager'])
      )
  )
);

commit;
