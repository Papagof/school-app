"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createClass(input: { name: string; arm?: string; classTeacherId?: string }) {
  const supabase = await createClient();
  const { error } = await supabase.from("classes").insert({
    name: input.name,
    arm: input.arm || null,
    class_teacher_id: input.classTeacherId || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/classes");
}

export async function updateClass(
  classId: string,
  fields: Partial<{ name: string; arm: string | null; class_teacher_id: string | null; is_active: boolean }>
) {
  const supabase = await createClient();
  const { error } = await supabase.from("classes").update(fields).eq("id", classId);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/classes");
}

export async function promotePupils(fromClassId: string, toClassId: string, pupilIds: string[]) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_promote_pupils", {
    p_from_class_id: fromClassId,
    p_to_class_id: toClassId,
    p_pupil_ids: pupilIds,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/pupils");
  revalidatePath("/proprietress/pupils/promote");
}
