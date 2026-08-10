-- 0003_scores_grading.sql
-- Assessment components, grade scale, scores, cached subject results, attendance,
-- affective ratings, report cards, and the recompute/publish functions.

create table assessment_components (
  id uuid primary key default gen_random_uuid(),
  term_id uuid not null references terms(id) on delete cascade,
  name text not null,
  weight numeric(5,2) not null,
  max_score numeric(5,2) not null default 100,
  sort_order smallint not null default 0,
  unique (term_id, name)
);

create table grade_scale (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references academic_sessions(id) on delete cascade,
  min_score numeric(5,2) not null,
  max_score numeric(5,2) not null,
  grade_letter text not null,
  remark text,
  unique (session_id, grade_letter)
);

create table scores (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  class_subject_id uuid not null references class_subjects(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  assessment_component_id uuid not null references assessment_components(id) on delete cascade,
  score numeric(5,2) not null check (score >= 0),
  entered_by uuid references profiles(id),
  entered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (pupil_id, class_subject_id, term_id, assessment_component_id)
);

create table pupil_subject_term_results (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  class_subject_id uuid not null references class_subjects(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  total_score numeric(6,2),
  grade_letter text,
  class_average numeric(6,2),
  position_in_subject int,
  subject_teacher_remark text,
  computed_at timestamptz not null default now(),
  unique (pupil_id, class_subject_id, term_id)
);

create table affective_traits (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order smallint not null default 0
);

create table pupil_affective_ratings (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  trait_id uuid not null references affective_traits(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  rated_by uuid references profiles(id),
  unique (pupil_id, term_id, trait_id)
);

create table attendance_records (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  date date not null,
  status attendance_status not null,
  marked_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  unique (pupil_id, date)
);

create table report_cards (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  average_score numeric(6,2),
  overall_position int,
  class_size int,
  times_school_opened int,
  times_present int,
  times_absent int,
  class_teacher_comment text,
  proprietress_comment text,
  status report_card_status not null default 'draft',
  generated_at timestamptz,
  published_at timestamptz,
  pdf_storage_path text,
  unique (pupil_id, term_id)
);

create index idx_scores_pupil on scores(pupil_id);
create index idx_scores_class_subject on scores(class_subject_id);
create index idx_scores_term on scores(term_id);
create index idx_psr_pupil on pupil_subject_term_results(pupil_id);
create index idx_psr_class_subject_term on pupil_subject_term_results(class_subject_id, term_id);
create index idx_attendance_class_date on attendance_records(class_id, date);
create index idx_attendance_pupil on attendance_records(pupil_id);
create index idx_report_cards_pupil on report_cards(pupil_id);

-- ===== Recompute function: totals/grade/class-average/position for one class_subject+term =====
create function fn_recompute_subject_results(p_term_id uuid, p_class_subject_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  with totals as (
    select s.pupil_id,
      sum(s.score / ac.max_score * ac.weight) as total_score
    from scores s
    join assessment_components ac on ac.id = s.assessment_component_id
    where s.term_id = p_term_id and s.class_subject_id = p_class_subject_id
    group by s.pupil_id
  ),
  ranked as (
    select pupil_id, total_score,
      avg(total_score) over () as class_average,
      rank() over (order by total_score desc) as position_in_subject
    from totals
  )
  insert into pupil_subject_term_results
    (pupil_id, class_subject_id, term_id, total_score, class_average, position_in_subject, grade_letter, computed_at)
  select r.pupil_id, p_class_subject_id, p_term_id, r.total_score, r.class_average, r.position_in_subject,
    (
      select gs.grade_letter from grade_scale gs
      join terms t on t.id = p_term_id
      where gs.session_id = t.session_id
        and r.total_score between gs.min_score and gs.max_score
      limit 1
    ),
    now()
  from ranked r
  on conflict (pupil_id, class_subject_id, term_id)
  do update set
    total_score = excluded.total_score,
    class_average = excluded.class_average,
    position_in_subject = excluded.position_in_subject,
    grade_letter = excluded.grade_letter,
    computed_at = now();
end;
$$;

create function trg_scores_recompute()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform fn_recompute_subject_results(
    coalesce(new.term_id, old.term_id),
    coalesce(new.class_subject_id, old.class_subject_id)
  );
  return null;
end;
$$;

create trigger scores_after_change
  after insert or update or delete on scores
  for each row execute function trg_scores_recompute();

-- ===== Publish report cards for a whole class/term =====
create function fn_publish_report_cards(p_term_id uuid, p_class_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_subject record;
  v_term record;
  v_class_size int;
begin
  if not is_staff_admin() and p_class_id not in (select current_teacher_class_ids()) then
    raise exception 'insufficient privileges';
  end if;

  select * into v_term from terms where id = p_term_id;

  for v_class_subject in select id from class_subjects where class_id = p_class_id loop
    perform fn_recompute_subject_results(p_term_id, v_class_subject.id);
  end loop;

  select count(*) into v_class_size from pupils where class_id = p_class_id and status = 'active';

  with pupil_avgs as (
    select psr.pupil_id, avg(psr.total_score) as average_score
    from pupil_subject_term_results psr
    join class_subjects cs on cs.id = psr.class_subject_id
    where cs.class_id = p_class_id and psr.term_id = p_term_id
    group by psr.pupil_id
  ),
  ranked as (
    select pupil_id, average_score,
      rank() over (order by average_score desc) as overall_position
    from pupil_avgs
  ),
  attendance_agg as (
    select pupil_id,
      count(*) filter (where status in ('present','absent','late','excused')) as times_school_opened,
      count(*) filter (where status = 'present') as times_present,
      count(*) filter (where status = 'absent') as times_absent
    from attendance_records
    where class_id = p_class_id and date between v_term.start_date and v_term.end_date
    group by pupil_id
  )
  insert into report_cards
    (pupil_id, term_id, average_score, overall_position, class_size,
     times_school_opened, times_present, times_absent, status, generated_at, published_at)
  select r.pupil_id, p_term_id, r.average_score, r.overall_position, v_class_size,
    coalesce(a.times_school_opened, 0), coalesce(a.times_present, 0), coalesce(a.times_absent, 0),
    'published', now(), now()
  from ranked r
  left join attendance_agg a on a.pupil_id = r.pupil_id
  on conflict (pupil_id, term_id)
  do update set
    average_score = excluded.average_score,
    overall_position = excluded.overall_position,
    class_size = excluded.class_size,
    times_school_opened = excluded.times_school_opened,
    times_present = excluded.times_present,
    times_absent = excluded.times_absent,
    status = 'published',
    generated_at = now(),
    published_at = now();
end;
$$;

-- ===== RLS =====
alter table assessment_components enable row level security;
alter table grade_scale enable row level security;
alter table affective_traits enable row level security;

create policy assessment_components_select on assessment_components for select using (auth.role() = 'authenticated');
create policy assessment_components_write on assessment_components for all using (is_staff_admin()) with check (is_staff_admin());

create policy grade_scale_select on grade_scale for select using (auth.role() = 'authenticated');
create policy grade_scale_write on grade_scale for all using (is_staff_admin()) with check (is_staff_admin());

create policy affective_traits_select on affective_traits for select using (auth.role() = 'authenticated');
create policy affective_traits_write on affective_traits for all using (is_staff_admin()) with check (is_staff_admin());

alter table scores enable row level security;

create policy scores_select on scores for select using (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
  or pupil_id in (select current_parent_pupil_ids())
);
create policy scores_insert on scores for insert with check (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
);
create policy scores_update on scores for update using (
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
create policy scores_delete on scores for delete using (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
);

alter table pupil_subject_term_results enable row level security;
create policy psr_select on pupil_subject_term_results for select using (
  is_staff_admin()
  or class_subject_id in (
      select cs.id from class_subjects cs
      where cs.class_id in (select current_teacher_class_ids())
         or cs.id in (select current_subject_teacher_class_subject_ids()))
  or pupil_id in (select current_parent_pupil_ids())
);
create policy psr_write on pupil_subject_term_results for all using (is_staff_admin()) with check (is_staff_admin());

alter table pupil_affective_ratings enable row level security;
create policy par_select on pupil_affective_ratings for select using (
  is_staff_admin()
  or pupil_id in (
      select p.id from pupils p
      where p.class_id in (select current_teacher_class_ids())
         or p.class_id in (select cs.class_id from class_subjects cs where cs.id in (select current_subject_teacher_class_subject_ids())))
  or pupil_id in (select current_parent_pupil_ids())
);
create policy par_write on pupil_affective_ratings for all using (
  is_staff_admin()
  or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
) with check (
  is_staff_admin()
  or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
);

alter table attendance_records enable row level security;
create policy attendance_select on attendance_records for select using (
  is_staff_admin()
  or class_id in (select current_teacher_class_ids())
  or pupil_id in (select current_parent_pupil_ids())
);
create policy attendance_write on attendance_records for all using (
  is_staff_admin() or class_id in (select current_teacher_class_ids())
) with check (
  is_staff_admin() or class_id in (select current_teacher_class_ids())
);

alter table report_cards enable row level security;
create policy report_cards_select on report_cards for select using (
  is_staff_admin()
  or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
  or pupil_id in (select current_parent_pupil_ids())
);
create policy report_cards_write on report_cards for all using (is_staff_admin()) with check (is_staff_admin());
