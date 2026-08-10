"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createSubject(input: { name: string; code?: string }) {
  const supabase = await createClient();
  const { error } = await supabase.from("subjects").insert({
    name: input.name,
    code: input.code || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/subjects");
}

export async function assignSubjectToClass(input: {
  classId: string;
  subjectId: string;
  subjectTeacherId?: string;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("class_subjects").upsert(
    {
      class_id: input.classId,
      subject_id: input.subjectId,
      subject_teacher_id: input.subjectTeacherId || null,
    },
    { onConflict: "class_id,subject_id" }
  );
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/subjects");
}

export async function removeClassSubject(classSubjectId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("class_subjects").update({ is_active: false }).eq("id", classSubjectId);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/subjects");
}
