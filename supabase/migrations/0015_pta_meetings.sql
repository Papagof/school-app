-- 0015_pta_meetings.sql
-- PTA & meeting scheduling (spec 3.12): meetings, RSVPs, documents.

create type meeting_audience_scope as enum ('all_parents','class_parents','all_staff');
create type rsvp_response as enum ('attending','not_attending','maybe');

create table meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  agenda text,
  venue_or_link text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  audience_scope meeting_audience_scope not null,
  class_id uuid references classes(id),
  created_by uuid not null references profiles(id),
  minutes_summary text,
  resolutions text,
  calendar_event_id uuid references calendar_events(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table meeting_rsvps (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references meetings(id) on delete cascade,
  profile_id uuid not null references profiles(id),
  response rsvp_response not null,
  responded_at timestamptz not null default now(),
  unique (meeting_id, profile_id)
);

create table meeting_documents (
  id uuid primary key default gen_random_uuid(),
  meeting_id uuid not null references meetings(id) on delete cascade,
  storage_path text not null,
  file_name text,
  uploaded_by uuid not null references profiles(id),
  uploaded_at timestamptz not null default now()
);

create index idx_meetings_class on meetings(class_id);
create index idx_meetings_created_by on meetings(created_by);
create index idx_meetings_calendar_event on meetings(calendar_event_id);
create index idx_meeting_rsvps_meeting on meeting_rsvps(meeting_id);
create index idx_meeting_rsvps_profile on meeting_rsvps(profile_id);
create index idx_meeting_documents_meeting on meeting_documents(meeting_id);
create index idx_meeting_documents_uploaded_by on meeting_documents(uploaded_by);

-- ===== RLS: meetings =====
alter table meetings enable row level security;

create policy meetings_select on meetings for select using (
  is_staff_admin()
  or (audience_scope = 'all_parents' and current_user_role() = 'parent')
  or (audience_scope = 'class_parents' and class_id in (select class_id from pupils where id in (select current_parent_pupil_ids())))
  or (audience_scope = 'all_staff' and current_user_role() in ('class_teacher','subject_teacher','bus_driver_attendant'))
);
create policy meetings_insert on meetings for insert with check (is_staff_admin());
create policy meetings_update on meetings for update using (is_staff_admin()) with check (is_staff_admin());
create policy meetings_delete on meetings for delete using (is_staff_admin());

-- ===== RLS: meeting_rsvps =====
alter table meeting_rsvps enable row level security;

create policy meeting_rsvps_select on meeting_rsvps for select using (
  is_staff_admin() or profile_id = (select auth.uid())
);
create policy meeting_rsvps_insert on meeting_rsvps for insert with check (
  profile_id = (select auth.uid()) and meeting_id in (select id from meetings)
);
create policy meeting_rsvps_update on meeting_rsvps for update using (
  profile_id = (select auth.uid())
) with check (
  profile_id = (select auth.uid()) and meeting_id in (select id from meetings)
);
create policy meeting_rsvps_delete on meeting_rsvps for delete using (
  is_staff_admin() or profile_id = (select auth.uid())
);

-- ===== RLS: meeting_documents =====
alter table meeting_documents enable row level security;

create policy meeting_documents_select on meeting_documents for select using (
  is_staff_admin() or meeting_id in (select id from meetings)
);
create policy meeting_documents_insert on meeting_documents for insert with check (is_staff_admin());
create policy meeting_documents_update on meeting_documents for update using (is_staff_admin()) with check (is_staff_admin());
create policy meeting_documents_delete on meeting_documents for delete using (is_staff_admin());

-- ===== Storage: `meeting-documents` bucket =====
insert into storage.buckets (id, name, public) values ('meeting-documents', 'meeting-documents', false);

create policy meeting_documents_objects_select on storage.objects for select using (
  bucket_id = 'meeting-documents' and (
    is_staff_admin()
    or (
      (storage.foldername(name))[1] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
      and (storage.foldername(name))[1]::uuid in (select id from meetings)
    )
  )
);
create policy meeting_documents_objects_insert on storage.objects for insert with check (
  bucket_id = 'meeting-documents' and is_staff_admin()
);
create policy meeting_documents_objects_update on storage.objects for update using (
  bucket_id = 'meeting-documents' and is_staff_admin()
);
create policy meeting_documents_objects_delete on storage.objects for delete using (
  bucket_id = 'meeting-documents' and is_staff_admin()
);
