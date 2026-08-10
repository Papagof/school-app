"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function getOrCreateConversation(
  guardianId: string,
  counterpartProfileId: string,
  pupilId?: string
) {
  const supabase = await createClient();

  let query = supabase
    .from("conversations")
    .select("id")
    .eq("guardian_id", guardianId)
    .eq("counterpart_profile_id", counterpartProfileId);
  query = pupilId ? query.eq("pupil_id", pupilId) : query.is("pupil_id", null);
  const { data: existing } = await query.maybeSingle();

  if (existing) return existing.id;

  const { data, error } = await supabase
    .from("conversations")
    .insert({ guardian_id: guardianId, counterpart_profile_id: counterpartProfileId, pupil_id: pupilId || null })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id;
}

export async function sendMessage(conversationId: string, body: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");
  if (!body.trim()) return;

  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_profile_id: user.id, body: body.trim() });
  if (error) throw new Error(error.message);

  revalidatePath("/parent/messages");
  revalidatePath("/teacher/messages");
  revalidatePath("/proprietress/messages");
}
