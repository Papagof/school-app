-- 0014_homework_assignments.sql
-- Homework/assignments (spec 3.9): teacher-posted assignments, lazily-created
-- pupil submissions, and the `homework` storage bucket.

create type submission_status as enum ('pending','submitted','late','graded');

create table assignments (
  id uuid primary key default gen_random_uuid(),
  class_subject_id uuid not null references class_subjects(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  title text not null,
  instructions text,
  attachment_path text,
  due_date date not null,
  max_score numeric(5,2),
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references assignments(id) on delete cascade,
  pupil_id uuid not null references pupils(id) on delete cascade,
  submitted_at timestamptz,
  attachment_path text,
  status submission_status not null default 'pending',
  score numeric(5,2),
  teacher_remark text,
  graded_by uuid references profiles(id),
  graded_at timestamptz,
  unique (assignment_id, pupil_id)
);

create index idx_assignments_class_subject on assignments(class_subject_id);
create index idx_assignments_term on assignments(term_id);
create index idx_assignments_created_by on assignments(created_by);
create index idx_submissions_assignment on assignment_submissions(assignment_id);
create index idx_submissions_pupil on assignment_submissions(pupil_id);
create index idx_submissions_graded_by on assignment_submissions(graded_by);

-- ===== RLS: assignments =====
alter table assignments enable row level security;

create policy assignments_select on assignments for select using (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select class_id from pupils where id in (select current_parent_pupil_ids())))
);
create policy assignments_insert on assignments for insert with check (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
);
create policy assignments_update on assignments for update using (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
) with check (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
);
create policy assignments_delete on assignments for delete using (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
);

-- ===== RLS: assignment_submissions (column-split write -> RPCs only) =====
alter table assignment_submissions enable row level security;

create policy submissions_select on assignment_submissions for select using (
  is_staff_admin()
  or assignment_id in (
      select a.id from assignments a
      join class_subjects cs on cs.id = a.class_subject_id
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
  or pupil_id in (select current_parent_pupil_ids())
);
create policy submissions_insert on assignment_submissions for insert with check (is_staff_admin());
create policy submissions_update on assignment_submissions for update using (is_staff_admin()) with check (is_staff_admin());
create policy submissions_delete on assignment_submissions for delete using (is_staff_admin());

-- ===== RPCs =====
create function fn_submit_assignment(
  p_assignment_id uuid,
  p_pupil_id uuid,
  p_attachment_path text
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_due_date date;
  v_submission_id uuid;
begin
  if not (p_pupil_id in (select current_parent_pupil_ids())) then
    raise exception 'insufficient privileges';
  end if;

  select due_date into v_due_date from assignments where id = p_assignment_id;
  if v_due_date is null then
    raise exception 'assignment not found';
  end if;

  insert into assignment_submissions (assignment_id, pupil_id, attachment_path, submitted_at, status)
  values (
    p_assignment_id, p_pupil_id, p_attachment_path, now(),
    case when current_date > v_due_date then 'late'::submission_status else 'submitted'::submission_status end
  )
  on conflict (assignment_id, pupil_id) do update set
    attachment_path = excluded.attachment_path,
    submitted_at = excluded.submitted_at,
    status = excluded.status
  returning id into v_submission_id;

  return v_submission_id;
end;
$$;

create function fn_grade_assignment_submission(
  p_assignment_id uuid,
  p_pupil_id uuid,
  p_score numeric,
  p_teacher_remark text
) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_class_subject_id uuid;
begin
  select class_subject_id into v_class_subject_id from assignments where id = p_assignment_id;
  if not (
    is_staff_admin()
    or v_class_subject_id in (
        select cs.id from class_subjects cs
        where cs.class_id in (select current_teacher_class_ids())
           or cs.id in (select current_subject_teacher_class_subject_ids()))
  ) then
    raise exception 'insufficient privileges';
  end if;

  insert into assignment_submissions (assignment_id, pupil_id, score, teacher_remark, status, graded_by, graded_at)
  values (p_assignment_id, p_pupil_id, p_score, p_teacher_remark, 'graded', (select auth.uid()), now())
  on conflict (assignment_id, pupil_id) do update set
    score = excluded.score, teacher_remark = excluded.teacher_remark,
    status = 'graded', graded_by = excluded.graded_by, graded_at = excluded.graded_at;
end;
$$;

revoke execute on function fn_submit_assignment(uuid, uuid, text) from public, anon;
revoke execute on function fn_grade_assignment_submission(uuid, uuid, numeric, text) from public, anon;
grant execute on function fn_submit_assignment(uuid, uuid, text) to authenticated;
grant execute on function fn_grade_assignment_submission(uuid, uuid, numeric, text) to authenticated;

-- ===== Storage: `homework` bucket =====
-- Path convention: {classSubjectId}/{assignmentId}/brief/{filename} (teacher brief)
-- or {classSubjectId}/{assignmentId}/{pupilId}/{filename} (pupil submission).
-- The third segment is either the literal 'brief' or a pupil uuid, so every
-- cast of that segment to uuid is guarded by a regex check first -- casting
-- 'brief' straight to uuid would raise a hard error rather than just fail
-- the policy, since Postgres only short-circuits OR once a prior branch is
-- already true (never true here for a non-staff caller).
insert into storage.buckets (id, name, public) values ('homework', 'homework', false);

create policy homework_objects_select on storage.objects for select using (
  bucket_id = 'homework' and (
    is_staff_admin()
    or (storage.foldername(name))[1]::uuid in (
        select cs.id from class_subjects cs
        where cs.class_id in (select current_teacher_class_ids())
           or cs.id in (select current_subject_teacher_class_subject_ids()))
    or (
      (storage.foldername(name))[3] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
      and (storage.foldername(name))[3]::uuid in (select current_parent_pupil_ids())
    )
  )
);

create policy homework_objects_insert on storage.objects for insert with check (
  bucket_id = 'homework' and (
    is_staff_admin()
    or ((storage.foldername(name))[3] = 'brief' and (storage.foldername(name))[1]::uuid in (
        select cs.id from class_subjects cs
        where cs.class_id in (select current_teacher_class_ids())
           or cs.id in (select current_subject_teacher_class_subject_ids())))
    or (
      (storage.foldername(name))[3] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
      and (storage.foldername(name))[3]::uuid in (select current_parent_pupil_ids())
    )
  )
);

create policy homework_objects_delete on storage.objects for delete using (
  bucket_id = 'homework' and (
    is_staff_admin()
    or (
      (storage.foldername(name))[3] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
      and (storage.foldername(name))[3]::uuid in (select current_parent_pupil_ids())
    )
  )
);
