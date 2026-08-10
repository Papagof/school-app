-- 0004_fees.sql
-- Fee items, class/term rates, per-pupil bills + lines, stubbed payments, allocations.

create table fee_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  is_mandatory boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table fee_item_class_rates (
  id uuid primary key default gen_random_uuid(),
  fee_item_id uuid not null references fee_items(id) on delete cascade,
  class_id uuid not null references classes(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  amount numeric(10,2) not null,
  unique (fee_item_id, class_id, term_id)
);

create table fee_bills (
  id uuid primary key default gen_random_uuid(),
  pupil_id uuid not null references pupils(id) on delete cascade,
  term_id uuid not null references terms(id) on delete cascade,
  total_amount numeric(10,2) not null default 0,
  amount_paid numeric(10,2) not null default 0,
  balance numeric(10,2) generated always as (total_amount - amount_paid) stored,
  status fee_bill_status not null default 'unpaid',
  generated_at timestamptz not null default now(),
  unique (pupil_id, term_id)
);

create table fee_bill_lines (
  id uuid primary key default gen_random_uuid(),
  fee_bill_id uuid not null references fee_bills(id) on delete cascade,
  fee_item_id uuid not null references fee_items(id),
  amount numeric(10,2) not null,
  is_opted_in boolean not null default true,
  amount_paid numeric(10,2) not null default 0,
  status fee_bill_status not null default 'unpaid',
  unique (fee_bill_id, fee_item_id)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  family_transaction_id uuid not null default gen_random_uuid(),
  guardian_id uuid not null references guardians(id),
  amount numeric(10,2) not null,
  method payment_method not null default 'stub',
  status payment_status not null default 'success',
  reference text not null unique,
  gateway_provider text,
  gateway_raw_response jsonb,
  paid_at timestamptz not null default now()
);

create table payment_allocations (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references payments(id) on delete cascade,
  fee_bill_line_id uuid not null references fee_bill_lines(id),
  amount_allocated numeric(10,2) not null
);

create index idx_fee_item_class_rates_class_term on fee_item_class_rates(class_id, term_id);
create index idx_fee_bills_pupil on fee_bills(pupil_id);
create index idx_fee_bill_lines_bill on fee_bill_lines(fee_bill_id);
create index idx_payments_guardian on payments(guardian_id);
create index idx_payments_family_txn on payments(family_transaction_id);
create index idx_payment_allocations_payment on payment_allocations(payment_id);
create index idx_payment_allocations_line on payment_allocations(fee_bill_line_id);

-- ===== Generate a pupil's term bill from fee_item_class_rates =====
create function fn_generate_fee_bill(p_pupil_id uuid, p_term_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_class_id uuid;
  v_bill_id uuid;
  v_total numeric(10,2);
begin
  if not is_staff_admin() then
    raise exception 'insufficient privileges';
  end if;

  select class_id into v_class_id from pupils where id = p_pupil_id;

  insert into fee_bills (pupil_id, term_id, total_amount)
  values (p_pupil_id, p_term_id, 0)
  on conflict (pupil_id, term_id) do update set generated_at = now()
  returning id into v_bill_id;

  insert into fee_bill_lines (fee_bill_id, fee_item_id, amount, is_opted_in)
  select v_bill_id, fic.fee_item_id, fic.amount, fi.is_mandatory
  from fee_item_class_rates fic
  join fee_items fi on fi.id = fic.fee_item_id
  where fic.class_id = v_class_id and fic.term_id = p_term_id
  on conflict (fee_bill_id, fee_item_id) do nothing;

  select coalesce(sum(amount), 0) into v_total
  from fee_bill_lines where fee_bill_id = v_bill_id and is_opted_in;

  update fee_bills set total_amount = v_total where id = v_bill_id;

  return v_bill_id;
end;
$$;

-- ===== Parent opt-in/out of an optional fee line (recomputes bill total) =====
create function fn_set_fee_line_optin(p_fee_bill_line_id uuid, p_opted_in boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bill_id uuid;
  v_pupil_id uuid;
  v_total numeric(10,2);
begin
  select fbl.fee_bill_id, fb.pupil_id into v_bill_id, v_pupil_id
  from fee_bill_lines fbl
  join fee_bills fb on fb.id = fbl.fee_bill_id
  where fbl.id = p_fee_bill_line_id;

  if not (is_staff_admin() or v_pupil_id in (select current_parent_pupil_ids())) then
    raise exception 'insufficient privileges';
  end if;

  update fee_bill_lines set is_opted_in = p_opted_in where id = p_fee_bill_line_id;

  select coalesce(sum(amount), 0) into v_total
  from fee_bill_lines where fee_bill_id = v_bill_id and is_opted_in;

  update fee_bills set total_amount = v_total where id = v_bill_id;
end;
$$;

-- ===== Apply a payment allocation: bump line/bill amount_paid + status =====
create function fn_apply_payment_allocation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bill_id uuid;
  v_line_amount numeric(10,2);
  v_line_paid numeric(10,2);
  v_bill_total numeric(10,2);
  v_bill_paid numeric(10,2);
begin
  update fee_bill_lines
  set amount_paid = amount_paid + new.amount_allocated
  where id = new.fee_bill_line_id
  returning fee_bill_id, amount, amount_paid into v_bill_id, v_line_amount, v_line_paid;

  update fee_bill_lines
  set status = case
    when amount_paid <= 0 then 'unpaid'
    when amount_paid >= amount then 'paid'
    else 'partial'
  end
  where id = new.fee_bill_line_id;

  select total_amount, (amount_paid) into v_bill_total, v_bill_paid from fee_bills where id = v_bill_id;

  update fee_bills
  set amount_paid = amount_paid + new.amount_allocated
  where id = v_bill_id
  returning total_amount, amount_paid into v_bill_total, v_bill_paid;

  update fee_bills
  set status = case
    when amount_paid <= 0 then 'unpaid'
    when amount_paid >= total_amount then 'paid'
    else 'partial'
  end
  where id = v_bill_id;

  return new;
end;
$$;

create trigger payment_allocations_after_insert
  after insert on payment_allocations
  for each row execute function fn_apply_payment_allocation();

-- ===== RLS =====
alter table fee_items enable row level security;
alter table fee_item_class_rates enable row level security;

create policy fee_items_select on fee_items for select using (auth.role() = 'authenticated');
create policy fee_items_write on fee_items for all using (is_staff_admin()) with check (is_staff_admin());

create policy fee_item_class_rates_select on fee_item_class_rates for select using (auth.role() = 'authenticated');
create policy fee_item_class_rates_write on fee_item_class_rates for all using (is_staff_admin()) with check (is_staff_admin());

alter table fee_bills enable row level security;
create policy fee_bills_select on fee_bills for select using (
  is_staff_admin()
  or pupil_id in (select current_parent_pupil_ids())
  or pupil_id in (select id from pupils where class_id in (select current_teacher_class_ids()))
);
create policy fee_bills_write on fee_bills for all using (is_staff_admin()) with check (is_staff_admin());

alter table fee_bill_lines enable row level security;
create policy fee_bill_lines_select on fee_bill_lines for select using (
  is_staff_admin()
  or fee_bill_id in (select id from fee_bills where pupil_id in (select current_parent_pupil_ids()))
  or fee_bill_id in (select id from fee_bills where pupil_id in (select id from pupils where class_id in (select current_teacher_class_ids())))
);
create policy fee_bill_lines_staff_write on fee_bill_lines for all using (is_staff_admin()) with check (is_staff_admin());

alter table payments enable row level security;
create policy payments_select on payments for select using (
  is_staff_admin() or guardian_id in (select current_guardian_ids())
);
create policy payments_insert on payments for insert with check (
  is_staff_admin() or guardian_id in (select current_guardian_ids())
);

alter table payment_allocations enable row level security;
create policy payment_allocations_select on payment_allocations for select using (
  is_staff_admin()
  or payment_id in (select id from payments where guardian_id in (select current_guardian_ids()))
);
create policy payment_allocations_insert on payment_allocations for insert with check (
  is_staff_admin()
  or payment_id in (select id from payments where guardian_id in (select current_guardian_ids()))
);
