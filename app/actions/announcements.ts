"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

export async function createAnnouncement(input: {
  title: string;
  body: string;
  scope: Enums<"announcement_scope">;
  classId?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("announcements").insert({
    title: input.title,
    body: input.body,
    scope: input.scope,
    class_id: input.scope === "class" ? input.classId || null : null,
    created_by: user.id,
    published_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);

  revalidatePath("/proprietress/announcements");
  revalidatePath("/parent/announcements");
}
