-- 0007_performance_hardening.sql
-- Missing FK indexes, RLS initplan caching (wrap auth.uid()/auth.role() in
-- `select`), and splitting "for all" write policies into per-action policies
-- so they stop overlapping with the dedicated select policy on every read.

-- ===== Missing FK indexes =====
create index idx_announcements_created_by on announcements(created_by);
create index idx_attendance_marked_by on attendance_records(marked_by);
create index idx_class_subjects_subject on class_subjects(subject_id);
create index idx_conversations_pupil on conversations(pupil_id);
create index idx_fee_bill_lines_fee_item on fee_bill_lines(fee_item_id);
create index idx_fee_bills_term on fee_bills(term_id);
create index idx_fee_item_class_rates_term on fee_item_class_rates(term_id);
create index idx_messages_sender on messages(sender_profile_id);
create index idx_par_rated_by on pupil_affective_ratings(rated_by);
create index idx_par_term on pupil_affective_ratings(term_id);
create index idx_par_trait on pupil_affective_ratings(trait_id);
create index idx_psr_term on pupil_subject_term_results(term_id);
create index idx_report_cards_term on report_cards(term_id);
create index idx_scores_assessment_component on scores(assessment_component_id);
create index idx_scores_entered_by on scores(entered_by);

-- ===== profiles =====
drop policy profiles_select on profiles;
drop policy profiles_update_self on profiles;
drop policy profiles_staff_manage on profiles;

create policy profiles_select on profiles for select using (
  id = (select auth.uid()) or is_staff_admin()
);
create policy profiles_insert on profiles for insert with check (is_staff_admin());
create policy profiles_update on profiles for update using (
  id = (select auth.uid()) or is_staff_admin()
) with check (
  id = (select auth.uid()) or is_staff_admin()
);
create policy profiles_delete on profiles for delete using (is_staff_admin());

-- ===== Reference tables: select-all-authenticated + staff-only write, split per action =====
do $$
declare
  t text;
begin
  foreach t in array array[
    'academic_sessions','terms','classes','subjects','class_subjects',
    'assessment_components','grade_scale','affective_traits',
    'fee_items','fee_item_class_rates'
  ] loop
    execute format('drop policy %I_select on %I', t, t);
    execute format('drop policy %I_write on %I', t, t);
    execute format('create policy %I_select on %I for select using ((select auth.role()) = ''authenticated'')', t, t);
    execute format('create policy %I_insert on %I for insert with check (is_staff_admin())', t, t);
    execute format('create policy %I_update on %I for update using (is_staff_admin()) with check (is_staff_admin())', t, t);
    execute format('create policy %I_delete on %I for delete using (is_staff_admin())', t, t);
  end loop;
end $$;

-- ===== Staff-write-only tables that keep their existing (non-auth.*) select policy =====
do $$
declare
  t text;
begin
  foreach t in array array[
    'pupils','guardians','pupil_guardians','report_cards','fee_bills'
  ] loop
    execute format('drop policy %I_write on %I', t, t);
    execute format('create policy %I_insert on %I for insert with check (is_staff_admin())', t, t);
    execute format('create policy %I_update on %I for update using (is_staff_admin()) with check (is_staff_admin())', t, t);
    execute format('create policy %I_delete on %I for delete using (is_staff_admin())', t, t);
  end loop;
end $$;

-- pupil_subject_term_results used the "psr_*" naming shorthand
drop policy psr_write on pupil_subject_term_results;
create policy pupil_subject_term_results_insert on pupil_subject_term_results for insert with check (is_staff_admin());
create policy pupil_subject_term_results_update on pupil_subject_term_results for update using (is_staff_admin()) with check (is_staff_admin());
create policy pupil_subject_term_results_delete on pupil_subject_term_results for delete using (is_staff_admin());

-- fee_bill_lines' write policy was named "fee_bill_lines_staff_write" instead of "_write"
drop policy fee_bill_lines_staff_write on fee_bill_lines;
create policy fee_bill_lines_insert on fee_bill_lines for insert with check (is_staff_admin());
create policy fee_bill_lines_update on fee_bill_lines for update using (is_staff_admin()) with check (is_staff_admin());
create policy fee_bill_lines_delete on fee_bill_lines for delete using (is_staff_admin());

-- ===== pupil_affective_ratings: staff or the pupil's own class teacher =====
drop policy par_write on pupil_affective_ratings;
create policy par_insert on pupil_affective_ratings for insert with check (
  is_staff_admin() or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
);
create policy par_update on pupil_affective_ratings for update using (
  is_staff_admin() or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
) with check (
  is_staff_admin() or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
);
create policy par_delete on pupil_affective_ratings for delete using (
  is_staff_admin() or pupil_id in (select p.id from pupils p where p.class_id in (select current_teacher_class_ids()))
);

-- ===== attendance_records: staff or the class's own class teacher =====
drop policy attendance_write on attendance_records;
create policy attendance_insert on attendance_records for insert with check (
  is_staff_admin() or class_id in (select current_teacher_class_ids())
);
create policy attendance_update on attendance_records for update using (
  is_staff_admin() or class_id in (select current_teacher_class_ids())
) with check (
  is_staff_admin() or class_id in (select current_teacher_class_ids())
);
create policy attendance_delete on attendance_records for delete using (
  is_staff_admin() or class_id in (select current_teacher_class_ids())
);

-- ===== conversations / messages / announcements / notifications_log: wrap auth.uid() =====
drop policy conversations_select on conversations;
drop policy conversations_insert on conversations;
create policy conversations_select on conversations for select using (
  is_staff_admin()
  or guardian_id in (select current_guardian_ids())
  or counterpart_profile_id = (select auth.uid())
);
create policy conversations_insert on conversations for insert with check (
  is_staff_admin()
  or guardian_id in (select current_guardian_ids())
  or counterpart_profile_id = (select auth.uid())
);

drop policy messages_insert on messages;
drop policy messages_update_read on messages;
create policy messages_insert on messages for insert with check (
  sender_profile_id = (select auth.uid())
  and conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = (select auth.uid()))
);
create policy messages_update_read on messages for update using (
  conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = (select auth.uid()))
) with check (
  conversation_id in (
      select id from conversations
      where guardian_id in (select current_guardian_ids())
         or counterpart_profile_id = (select auth.uid()))
);

drop policy announcements_update on announcements;
drop policy announcements_delete on announcements;
create policy announcements_update on announcements for update using (
  is_staff_admin() or created_by = (select auth.uid())
) with check (
  is_staff_admin() or created_by = (select auth.uid())
);
create policy announcements_delete on announcements for delete using (
  is_staff_admin() or created_by = (select auth.uid())
);

drop policy notifications_select on notifications_log;
drop policy notifications_insert on notifications_log;
create policy notifications_select on notifications_log for select using (
  is_staff_admin() or recipient_profile_id = (select auth.uid())
);
create policy notifications_insert on notifications_log for insert with check (
  is_staff_admin() or recipient_profile_id = (select auth.uid())
);
