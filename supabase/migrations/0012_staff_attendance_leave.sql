-- 0012_staff_attendance_leave.sql
-- Staff profile fields, clock-in/out attendance, leave requests, and a
-- security_invoker trend view (spec 3.11).

alter table profiles add column position text;
alter table profiles add column date_employed date;

create type staff_employment_status as enum ('active','on_leave','resigned');
alter table profiles add column employment_status staff_employment_status not null default 'active';

create table staff_attendance (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  date date not null,
  clock_in timestamptz,
  clock_out timestamptz,
  clock_in_lat numeric(9,6),
  clock_in_lng numeric(9,6),
  status attendance_status not null default 'present',
  marked_by uuid references profiles(id),
  notes text,
  created_at timestamptz not null default now(),
  unique (profile_id, date)
);

create type leave_type as enum ('sick','casual','annual','other');
create type leave_request_status as enum ('pending','approved','declined');

create table leave_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references profiles(id) on delete cascade,
  leave_type leave_type not null,
  start_date date not null,
  end_date date not null,
  reason text,
  status leave_request_status not null default 'pending',
  reviewed_by uuid references profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create index idx_staff_attendance_profile on staff_attendance(profile_id);
create index idx_staff_attendance_marked_by on staff_attendance(marked_by);
create index idx_leave_requests_profile on leave_requests(profile_id);
create index idx_leave_requests_reviewed_by on leave_requests(reviewed_by);
create index idx_leave_requests_status on leave_requests(status);

create view v_staff_attendance_trend
with (security_invoker = true) as
select profile_id,
  count(*) filter (where status = 'late')   as late_count,
  count(*) filter (where status = 'absent') as absent_count,
  count(*) as total_marked_days
from staff_attendance
group by profile_id;

-- ===== RLS =====
alter table staff_attendance enable row level security;

create policy staff_attendance_select on staff_attendance for select using (
  is_staff_admin() or profile_id = (select auth.uid())
);
create policy staff_attendance_insert on staff_attendance for insert with check (
  is_staff_admin() or profile_id = (select auth.uid())
);
create policy staff_attendance_update on staff_attendance for update using (
  is_staff_admin() or (profile_id = (select auth.uid()) and date = current_date)
) with check (
  is_staff_admin() or (profile_id = (select auth.uid()) and date = current_date)
);
create policy staff_attendance_delete on staff_attendance for delete using (is_staff_admin());

alter table leave_requests enable row level security;

create policy leave_requests_select on leave_requests for select using (
  is_staff_admin() or profile_id = (select auth.uid())
);
create policy leave_requests_insert on leave_requests for insert with check (
  is_staff_admin() or profile_id = (select auth.uid())
);
create policy leave_requests_update on leave_requests for update using (
  is_staff_admin()
) with check (
  is_staff_admin()
);
create policy leave_requests_delete on leave_requests for delete using (
  is_staff_admin() or (profile_id = (select auth.uid()) and status = 'pending')
);
