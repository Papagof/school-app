-- 0010_fix_payment_allocation_status_cast.sql
-- fn_apply_payment_allocation's CASE expression returned untyped text literals,
-- which Postgres could not implicitly cast to fee_bill_status when assigning to
-- fee_bill_lines.status / fee_bills.status. Cast each branch explicitly.

create or replace function fn_apply_payment_allocation()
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
    when amount_paid <= 0 then 'unpaid'::fee_bill_status
    when amount_paid >= amount then 'paid'::fee_bill_status
    else 'partial'::fee_bill_status
  end
  where id = new.fee_bill_line_id;

  select total_amount, amount_paid into v_bill_total, v_bill_paid from fee_bills where id = v_bill_id;

  update fee_bills
  set amount_paid = amount_paid + new.amount_allocated
  where id = v_bill_id
  returning total_amount, amount_paid into v_bill_total, v_bill_paid;

  update fee_bills
  set status = case
    when amount_paid <= 0 then 'unpaid'::fee_bill_status
    when amount_paid >= total_amount then 'paid'::fee_bill_status
    else 'partial'::fee_bill_status
  end
  where id = v_bill_id;

  return new;
end;
$$;
