"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createAssignment(input: {
  id: string;
  classSubjectId: string;
  termId: string;
  title: string;
  instructions?: string;
  attachmentPath?: string;
  dueDate: string;
  maxScore?: number;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("assignments").insert({
    id: input.id,
    class_subject_id: input.classSubjectId,
    term_id: input.termId,
    title: input.title,
    instructions: input.instructions || null,
    attachment_path: input.attachmentPath || null,
    due_date: input.dueDate,
    max_score: input.maxScore ?? null,
    created_by: user.id,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/teacher/homework");
}

export async function submitAssignment(assignmentId: string, pupilId: string, attachmentPath: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_submit_assignment", {
    p_assignment_id: assignmentId,
    p_pupil_id: pupilId,
    p_attachment_path: attachmentPath,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/parent/homework");
}

export async function gradeSubmission(assignmentId: string, pupilId: string, score: number, remark?: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_grade_assignment_submission", {
    p_assignment_id: assignmentId,
    p_pupil_id: pupilId,
    p_score: score,
    p_teacher_remark: remark || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/teacher/homework");
  revalidatePath("/parent/homework");
}
