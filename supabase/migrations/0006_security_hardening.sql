-- 0006_security_hardening.sql
-- Fix mutable search_path on the pupil-code trigger, lock down functions that
-- should only ever run as triggers/internal calls, and add the missing
-- authorization check on fn_recompute_subject_results.

create or replace function generate_pupil_code()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.pupil_id_code is null then
    new.pupil_id_code := 'SCH-' || to_char(current_date, 'YYYY') || '-' ||
      lpad(nextval('pupil_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

-- fn_recompute_subject_results had no authorization check: any authenticated
-- user could invoke it directly via RPC to force a definer-context write into
-- pupil_subject_term_results for a class_subject they have no access to.
-- It is only ever meant to be called by the scores trigger or from
-- fn_publish_report_cards (both of which run as the function owner, so
-- revoking direct EXECUTE from anon/authenticated below does not break them).
create or replace function fn_recompute_subject_results(p_term_id uuid, p_class_subject_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not (
    is_staff_admin()
    or p_class_subject_id in (
        select cs.id from class_subjects cs
        where cs.class_id in (select current_teacher_class_ids())
           or cs.id in (select current_subject_teacher_class_subject_ids()))
  ) then
    raise exception 'insufficient privileges';
  end if;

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

-- Trigger-only functions: never meant to be called directly via RPC. Triggers
-- fire under the function's own execution semantics regardless of grants, so
-- revoking public/anon/authenticated EXECUTE does not break them.
revoke execute on function handle_new_user() from public, anon, authenticated;
revoke execute on function trg_scores_recompute() from public, anon, authenticated;
revoke execute on function fn_apply_payment_allocation() from public, anon, authenticated;

-- RBAC helper getters: only needed by RLS policies (evaluated as the
-- authenticated role) — anon never passes any policy that calls them, so drop
-- the anon grant.
revoke execute on function current_user_role() from public, anon;
revoke execute on function is_staff_admin() from public, anon;
revoke execute on function current_guardian_ids() from public, anon;
revoke execute on function current_parent_pupil_ids() from public, anon;
revoke execute on function current_teacher_class_ids() from public, anon;
revoke execute on function current_subject_teacher_class_subject_ids() from public, anon;
grant execute on function current_user_role() to authenticated;
grant execute on function is_staff_admin() to authenticated;
grant execute on function current_guardian_ids() to authenticated;
grant execute on function current_parent_pupil_ids() to authenticated;
grant execute on function current_teacher_class_ids() to authenticated;
grant execute on function current_subject_teacher_class_subject_ids() to authenticated;

-- Staff/parent-facing RPCs: called directly from the app as the logged-in
-- user, each already self-checks authorization internally — just drop the
-- unnecessary anon grant.
revoke execute on function fn_promote_pupils(uuid, uuid, uuid[]) from public, anon;
revoke execute on function fn_create_pupil_with_guardian(text, text, text, date, gender_type, uuid, text, text, uuid, text, boolean) from public, anon;
revoke execute on function fn_generate_fee_bill(uuid, uuid) from public, anon;
revoke execute on function fn_set_fee_line_optin(uuid, boolean) from public, anon;
revoke execute on function fn_publish_report_cards(uuid, uuid) from public, anon;
revoke execute on function fn_recompute_subject_results(uuid, uuid) from public, anon;
grant execute on function fn_promote_pupils(uuid, uuid, uuid[]) to authenticated;
grant execute on function fn_create_pupil_with_guardian(text, text, text, date, gender_type, uuid, text, text, uuid, text, boolean) to authenticated;
grant execute on function fn_generate_fee_bill(uuid, uuid) to authenticated;
grant execute on function fn_set_fee_line_optin(uuid, boolean) to authenticated;
grant execute on function fn_publish_report_cards(uuid, uuid) to authenticated;
grant execute on function fn_recompute_subject_results(uuid, uuid) to authenticated;
