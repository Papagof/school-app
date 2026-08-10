-- 0013_school_calendar.sql
-- School calendar events (spec 3.10). RLS mirrors announcements exactly.

create table calendar_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  venue text,
  start_at timestamptz not null,
  end_at timestamptz,
  scope announcement_scope not null,
  class_id uuid references classes(id),
  created_by uuid not null references profiles(id),
  reminder_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_calendar_events_class on calendar_events(class_id);
create index idx_calendar_events_created_by on calendar_events(created_by);
create index idx_calendar_events_start_at on calendar_events(start_at);

alter table calendar_events enable row level security;

create policy calendar_events_select on calendar_events for select using (
  scope = 'school_wide'
  or class_id in (select current_teacher_class_ids())
  or class_id in (select cs.class_id from class_subjects cs where cs.id in (select current_subject_teacher_class_subject_ids()))
  or class_id in (select class_id from pupils where id in (select current_parent_pupil_ids()))
  or is_staff_admin()
);
create policy calendar_events_insert on calendar_events for insert with check (
  is_staff_admin()
  or (current_user_role() = 'class_teacher' and class_id in (select current_teacher_class_ids()))
);
create policy calendar_events_update on calendar_events for update using (
  is_staff_admin() or created_by = (select auth.uid())
) with check (
  is_staff_admin() or created_by = (select auth.uid())
);
create policy calendar_events_delete on calendar_events for delete using (
  is_staff_admin() or created_by = (select auth.uid())
);
