-- 0001_core_schema.sql
-- Enums, profiles/auth wiring, RLS helper functions, academic structure.

-- ===== Enums =====
create type user_role as enum ('proprietress','class_teacher','subject_teacher','parent','admin');
create type pupil_status as enum ('active','graduated','withdrawn','transferred');
create type gender_type as enum ('male','female');
create type attendance_status as enum ('present','absent','late','excused');
create type fee_bill_status as enum ('unpaid','partial','paid');
create type payment_method as enum ('stub','card','bank_transfer','mobile_money','cash');
create type payment_status as enum ('pending','success','failed');
create type announcement_scope as enum ('school_wide','class');
create type notification_channel as enum ('push','sms','email','in_app');
create type report_card_status as enum ('draft','published');

-- ===== Profiles (1:1 with auth.users) =====
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'parent',
  full_name text not null,
  phone text,
  email text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce((new.raw_user_meta_data->>'role')::user_role, 'parent')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ===== RLS helper functions (SECURITY DEFINER to avoid recursive policy checks) =====
create function current_user_role()
returns user_role
language sql stable security definer set search_path = public as
$$ select role from profiles where id = auth.uid() $$;

create function is_staff_admin()
returns boolean
language sql stable security definer set search_path = public as
$$ select current_user_role() in ('proprietress','admin') $$;

create policy profiles_select on profiles for select using (
  id = auth.uid() or is_staff_admin()
);
create policy profiles_update_self on profiles for update using (
  id = auth.uid()
) with check (id = auth.uid());
create policy profiles_staff_manage on profiles for all using (
  is_staff_admin()
) with check (is_staff_admin());

-- ===== Academic structure =====
create table academic_sessions (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  start_date date not null,
  end_date date not null,
  is_current boolean not null default false,
  created_at timestamptz not null default now()
);

create table terms (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references academic_sessions(id) on delete cascade,
  name text not null,
  term_order smallint not null,
  start_date date not null,
  end_date date not null,
  next_term_begins date,
  is_current boolean not null default false,
  unique (session_id, term_order)
);

create table classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  arm text,
  class_teacher_id uuid references profiles(id),
  is_active boolean not null default true,
  unique (name, arm)
);

create table subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text unique,
  is_active boolean not null default true
);

create table class_subjects (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references classes(id) on delete cascade,
  subject_id uuid not null references subjects(id) on delete cascade,
  subject_teacher_id uuid references profiles(id),
  is_active boolean not null default true,
  unique (class_id, subject_id)
);

create index idx_classes_class_teacher on classes(class_teacher_id);
create index idx_class_subjects_class on class_subjects(class_id);
create index idx_class_subjects_subject_teacher on class_subjects(subject_teacher_id);
create index idx_terms_session on terms(session_id);

-- RLS: reference/academic-structure tables — readable by any authenticated user, writable by staff only
alter table academic_sessions enable row level security;
alter table terms enable row level security;
alter table classes enable row level security;
alter table subjects enable row level security;
alter table class_subjects enable row level security;

create policy academic_sessions_select on academic_sessions for select using (auth.role() = 'authenticated');
create policy academic_sessions_write on academic_sessions for all using (is_staff_admin()) with check (is_staff_admin());

create policy terms_select on terms for select using (auth.role() = 'authenticated');
create policy terms_write on terms for all using (is_staff_admin()) with check (is_staff_admin());

create policy classes_select on classes for select using (auth.role() = 'authenticated');
create policy classes_write on classes for all using (is_staff_admin()) with check (is_staff_admin());

create policy subjects_select on subjects for select using (auth.role() = 'authenticated');
create policy subjects_write on subjects for all using (is_staff_admin()) with check (is_staff_admin());

create policy class_subjects_select on class_subjects for select using (auth.role() = 'authenticated');
create policy class_subjects_write on class_subjects for all using (is_staff_admin()) with check (is_staff_admin());
