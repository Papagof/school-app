"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function upsertScores(
  classSubjectId: string,
  termId: string,
  entries: { pupilId: string; assessmentComponentId: string; score: number }[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rows = entries.map((e) => ({
    pupil_id: e.pupilId,
    class_subject_id: classSubjectId,
    term_id: termId,
    assessment_component_id: e.assessmentComponentId,
    score: e.score,
    entered_by: user?.id,
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("scores")
    .upsert(rows, { onConflict: "pupil_id,class_subject_id,term_id,assessment_component_id" });
  if (error) throw new Error(error.message);

  revalidatePath(`/teacher/scores/${classSubjectId}`);
}

export async function upsertAffectiveRatings(
  termId: string,
  entries: { pupilId: string; traitId: string; rating: number }[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rows = entries.map((e) => ({
    pupil_id: e.pupilId,
    term_id: termId,
    trait_id: e.traitId,
    rating: e.rating,
    rated_by: user?.id,
  }));

  const { error } = await supabase
    .from("pupil_affective_ratings")
    .upsert(rows, { onConflict: "pupil_id,term_id,trait_id" });
  if (error) throw new Error(error.message);

  revalidatePath("/teacher/report-cards");
}

export async function setReportCardComments(
  reportCardId: string,
  fields: { classTeacherComment?: string; proprietressComment?: string }
) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_set_report_card_comments", {
    p_report_card_id: reportCardId,
    p_class_teacher_comment: fields.classTeacherComment ?? null,
    p_proprietress_comment: fields.proprietressComment ?? null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/teacher/report-cards");
  revalidatePath("/proprietress");
}

export async function publishReportCards(termId: string, classId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_publish_report_cards", {
    p_term_id: termId,
    p_class_id: classId,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/teacher/report-cards");
  revalidatePath("/parent");
}
