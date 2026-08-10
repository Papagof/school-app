-- 0002_pupils_guardians.sql
-- Pupils, guardians, pupil<->guardian links, remaining RBAC helper functions, bulk promotion RPC.

create table pupils (
  id uuid primary key default gen_random_uuid(),
  pupil_id_code text not null unique,
  admission_number text not null unique,
  first_name text not null,
  last_name text not null,
  middle_name text,
  date_of_birth date,
  gender gender_type,
  photo_url text,
  class_id uuid references classes(id),
  admission_date date not null default current_date,
  home_address text,
  status pupil_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence pupil_code_seq;

create function generate_pupil_code()
returns trigger
language plpgsql
as $$
begin
  if new.pupil_id_code is null then
    new.pupil_id_code := 'SCH-' || to_char(current_date, 'YYYY') || '-' ||
      lpad(nextval('pupil_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

create trigger trg_pupil_code
  before insert on pupils
  for each row execute function generate_pupil_code();

create table guardians (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references profiles(id),
  full_name text not null,
  phone text,
  email text,
  occupation text,
  address text,
  created_at timestamptz not null default now()
);

create table pupil_guardians (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  guardian_id uuid not null references guardians(id) on delete cascade,
  relationship text not null,
  is_primary_contact boolean not null default false,
  unique (pupil_id, guardian_id)
);

create index idx_pupils_class on pupils(class_id);
create index idx_pupils_status on pupils(status);
create index idx_pupil_guardians_pupil on pupil_guardians(pupil_id);
create index idx_pupil_guardians_guardian on pupil_guardians(guardian_id);

-- ===== Remaining RBAC helper functions =====
create function current_guardian_ids()
returns setof uuid
language sql stable security definer set search_path = public as
$$ select id from guardians where profile_id = auth.uid() $$;

create function current_parent_pupil_ids()
returns setof uuid
language sql stable security definer set search_path = public as
$$
  select pg.pupil_id from pupil_guardians pg
  where pg.guardian_id in (select current_guardian_ids())
$$;

create function current_teacher_class_ids()
returns setof uuid
language sql stable security definer set search_path = public as
$$ select id from classes where class_teacher_id = auth.uid() $$;

create function current_subject_teacher_class_subject_ids()
returns setof uuid
language sql stable security definer set search_path = public as
$$ select id from class_subjects where subject_teacher_id = auth.uid() $$;

-- ===== RLS: pupils =====
alter table pupils enable row level security;

create policy pupils_select on pupils for select using (
  is_staff_admin()
  or (current_user_role() = 'class_teacher' and class_id in (select current_teacher_class_ids()))
  or (current_user_role() = 'subject_teacher' and class_id in (
        select cs.class_id from class_subjects cs
        where cs.id in (select current_subject_teacher_class_subject_ids())))
  or (current_user_role() = 'parent' and id in (select current_parent_pupil_ids()))
);
create policy pupils_write on pupils for all using (is_staff_admin()) with check (is_staff_admin());

-- ===== RLS: guardians =====
alter table guardians enable row level security;

create policy guardians_select on guardians for select using (
  is_staff_admin()
  or profile_id = auth.uid()
  or id in (
      select pg.guardian_id from pupil_guardians pg
      join pupils p on p.id = pg.pupil_id
      where p.class_id in (select current_teacher_class_ids())
         or p.class_id in (
              select cs.class_id from class_subjects cs
              where cs.id in (select current_subject_teacher_class_subject_ids()))
  )
);
create policy guardians_write on guardians for all using (is_staff_admin()) with check (is_staff_admin());

-- ===== RLS: pupil_guardians =====
alter table pupil_guardians enable row level security;

create policy pupil_guardians_select on pupil_guardians for select using (
  is_staff_admin()
  or guardian_id in (select current_guardian_ids())
  or pupil_id in (
      select p.id from pupils p
      where p.class_id in (select current_teacher_class_ids())
         or p.class_id in (
              select cs.class_id from class_subjects cs
              where cs.id in (select current_subject_teacher_class_subject_ids()))
  )
);
create policy pupil_guardians_write on pupil_guardians for all using (is_staff_admin()) with check (is_staff_admin());

-- ===== Bulk promotion RPC =====
create function fn_promote_pupils(p_from_class_id uuid, p_to_class_id uuid, p_pupil_ids uuid[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not is_staff_admin() then
    raise exception 'insufficient privileges';
  end if;

  update pupils
  set class_id = p_to_class_id, updated_at = now()
  where id = any(p_pupil_ids)
    and class_id = p_from_class_id
    and status = 'active';
end;
$$;

-- ===== Pupil + first guardian creation RPC (keeps "every pupil has >=1 guardian" true in practice) =====
create function fn_create_pupil_with_guardian(
  p_first_name text,
  p_last_name text,
  p_middle_name text,
  p_date_of_birth date,
  p_gender gender_type,
  p_class_id uuid,
  p_admission_number text,
  p_home_address text,
  p_guardian_id uuid,
  p_relationship text,
  p_is_primary_contact boolean
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pupil_id uuid;
begin
  if not is_staff_admin() then
    raise exception 'insufficient privileges';
  end if;

  insert into pupils (first_name, last_name, middle_name, date_of_birth, gender, class_id, admission_number, home_address)
  values (p_first_name, p_last_name, p_middle_name, p_date_of_birth, p_gender, p_class_id, p_admission_number, p_home_address)
  returning id into v_pupil_id;

  insert into pupil_guardians (pupil_id, guardian_id, relationship, is_primary_contact)
  values (v_pupil_id, p_guardian_id, p_relationship, p_is_primary_contact);

  return v_pupil_id;
end;
$$;
