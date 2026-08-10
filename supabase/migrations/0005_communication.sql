-- 0005_communication.sql
-- Conversations/messages, announcements, notifications log (stubbed sending).

create table conversations (
  id uuid primary key default gen_random_uuid(),
  guardian_id uuid not null references guardians(id) on delete cascade,
  counterpart_profile_id uuid not null references profiles(id),
  pupil_id uuid references pupils(id),
  created_at timestamptz not null default now(),
  unique (guardian_id, counterpart_profile_id, pupil_id)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_profile_id uuid not null references profiles(id),
  body text not null,
  sent_at timestamptz not null default now(),
  read_at timestamptz
);

create table announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  scope announcement_scope not null,
  class_id uuid references classes(id),
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create table notifications_log (
  id uuid primary key default gen_random_uuid(),
  recipient_profile_id uuid references profiles(id),
  channel notification_channel not null default 'in_app',
  title text not null,
  body text,
  status text not null default 'stubbed',
  related_entity_type text,
  related_entity_id uuid,
  created_at timestamptz not null default now()
);

create index idx_conversations_guardian on conversations(guardian_id);
create index idx_conversations_counterpart on conversations(counterpart_profile_id);
create index idx_messages_conversation on messages(conversation_id);
create index idx_announcements_class on announcements(class_id);
create index idx_notifications_recipient on notifications_log(recipient_profile_id);

-- ===== RLS =====
alter table conversations enable row level security;
create policy conversations_select on conversations for select using (
  is_staff_admin()
  or guardian_id in (select current_guardian_ids())
  or counterpart_profile_id = auth.uid()
);
create policy conversations_insert on conversations for insert with check (
  is_staff_admin()
  or guardian_id in (select current_guardian_ids())
  or counterpart_profile_id = auth.uid()
);

alter table messages enable row level security;
create policy messages_select on messages for select using (
  is_staff_admin()
  or conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = auth.uid())
);
create policy messages_insert on messages for insert with check (
  sender_profile_id = auth.uid()
  and conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = auth.uid())
);
create policy messages_update_read on messages for update using (
  conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = auth.uid())
) with check (
  conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = auth.uid())
);

alter table announcements enable row level security;
create policy announcements_select on announcements for select using (
  scope = 'school_wide'
  or class_id in (select current_teacher_class_ids())
  or class_id in (select cs.class_id from class_subjects cs where cs.id in (select current_subject_teacher_class_subject_ids()))
  or class_id in (select class_id from pupils where id in (select current_parent_pupil_ids()))
  or is_staff_admin()
);
create policy announcements_insert on announcements for insert with check (
  is_staff_admin()
  or (current_user_role() = 'class_teacher' and class_id in (select current_teacher_class_ids()))
);
create policy announcements_update on announcements for update using (
  is_staff_admin() or created_by = auth.uid()
) with check (
  is_staff_admin() or created_by = auth.uid()
);
create policy announcements_delete on announcements for delete using (
  is_staff_admin() or created_by = auth.uid()
);

alter table notifications_log enable row level security;
create policy notifications_select on notifications_log for select using (
  is_staff_admin() or recipient_profile_id = auth.uid()
);
create policy notifications_insert on notifications_log for insert with check (
  is_staff_admin() or recipient_profile_id = auth.uid()
);
