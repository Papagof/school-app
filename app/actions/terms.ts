"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createSession(input: { name: string; startDate: string; endDate: string }) {
  const supabase = await createClient();
  const { error } = await supabase.from("academic_sessions").insert({
    name: input.name,
    start_date: input.startDate,
    end_date: input.endDate,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/terms");
}

export async function setCurrentSession(sessionId: string) {
  const supabase = await createClient();
  await supabase.from("academic_sessions").update({ is_current: false }).neq("id", sessionId);
  const { error } = await supabase
    .from("academic_sessions")
    .update({ is_current: true })
    .eq("id", sessionId);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/terms");
}

export async function createTerm(input: {
  sessionId: string;
  name: string;
  termOrder: number;
  startDate: string;
  endDate: string;
  nextTermBegins?: string;
}) {
  const supabase = await createClient();
  const { data: term, error } = await supabase
    .from("terms")
    .insert({
      session_id: input.sessionId,
      name: input.name,
      term_order: input.termOrder,
      start_date: input.startDate,
      end_date: input.endDate,
      next_term_begins: input.nextTermBegins || null,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  const { error: caError } = await supabase.from("assessment_components").insert([
    { term_id: term.id, name: "CA1", weight: 20, max_score: 20, sort_order: 1 },
    { term_id: term.id, name: "CA2", weight: 20, max_score: 20, sort_order: 2 },
    { term_id: term.id, name: "Exam", weight: 60, max_score: 60, sort_order: 3 },
  ]);
  if (caError) throw new Error(caError.message);

  revalidatePath("/proprietress/terms");
}

export async function setCurrentTerm(termId: string) {
  const supabase = await createClient();
  await supabase.from("terms").update({ is_current: false }).neq("id", termId);
  const { error } = await supabase.from("terms").update({ is_current: true }).eq("id", termId);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/terms");
}

export async function upsertAssessmentComponent(input: {
  id?: string;
  termId: string;
  name: string;
  weight: number;
  maxScore: number;
  sortOrder: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("assessment_components").upsert(
    {
      id: input.id,
      term_id: input.termId,
      name: input.name,
      weight: input.weight,
      max_score: input.maxScore,
      sort_order: input.sortOrder,
    },
    { onConflict: "term_id,name" }
  );
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/terms");
}

export async function upsertGradeScaleRow(input: {
  id?: string;
  sessionId: string;
  gradeLetter: string;
  minScore: number;
  maxScore: number;
  remark?: string;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("grade_scale").upsert(
    {
      id: input.id,
      session_id: input.sessionId,
      grade_letter: input.gradeLetter,
      min_score: input.minScore,
      max_score: input.maxScore,
      remark: input.remark || null,
    },
    { onConflict: "session_id,grade_letter" }
  );
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/terms");
}
