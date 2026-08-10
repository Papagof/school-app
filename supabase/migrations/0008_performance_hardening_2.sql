-- 0008_performance_hardening_2.sql
-- Missed two direct auth.uid() calls in the previous pass.

drop policy guardians_select on guardians;
create policy guardians_select on guardians for select using (
  is_staff_admin()
  or profile_id = (select auth.uid())
  or id in (
      select pg.guardian_id from pupil_guardians pg
      join pupils p on p.id = pg.pupil_id
      where p.class_id in (select current_teacher_class_ids())
         or p.class_id in (
              select cs.class_id from class_subjects cs
              where cs.id in (select current_subject_teacher_class_subject_ids()))
  )
);

drop policy messages_select on messages;
create policy messages_select on messages for select using (
  is_staff_admin()
  or conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = (select auth.uid()))
);
