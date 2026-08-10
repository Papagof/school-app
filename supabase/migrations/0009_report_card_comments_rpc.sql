-- 0009_report_card_comments_rpc.sql
-- report_cards writes are staff-only via RLS (0007), but class teachers need
-- to set their own remark on their class's report cards. Expose a narrow RPC
-- that checks the caller is staff or the pupil's own class teacher, rather
-- than widening the table's RLS write policy.

create function fn_set_report_card_comments(
  p_report_card_id uuid,
  p_class_teacher_comment text,
  p_proprietress_comment text
) returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pupil_class_id uuid;
begin
  select p.class_id into v_pupil_class_id
  from report_cards rc
  join pupils p on p.id = rc.pupil_id
  where rc.id = p_report_card_id;

  if not (
    is_staff_admin()
    or v_pupil_class_id in (select current_teacher_class_ids())
  ) then
    raise exception 'insufficient privileges';
  end if;

  update report_cards
  set
    class_teacher_comment = coalesce(p_class_teacher_comment, class_teacher_comment),
    proprietress_comment = case when is_staff_admin() then coalesce(p_proprietress_comment, proprietress_comment) else proprietress_comment end
  where id = p_report_card_id;
end;
$$;

revoke execute on function fn_set_report_card_comments(uuid, text, text) from public, anon;
grant execute on function fn_set_report_card_comments(uuid, text, text) to authenticated;
