"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

const CALENDAR_PATHS = ["/proprietress/calendar", "/admin/calendar", "/teacher/calendar", "/parent/calendar"];

function revalidateCalendars() {
  for (const path of CALENDAR_PATHS) revalidatePath(path);
}

export async function createCalendarEvent(input: {
  title: string;
  description?: string;
  venue?: string;
  startAt: string;
  endAt?: string;
  scope: Enums<"announcement_scope">;
  classId?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("calendar_events").insert({
    title: input.title,
    description: input.description || null,
    venue: input.venue || null,
    start_at: input.startAt,
    end_at: input.endAt || null,
    scope: input.scope,
    class_id: input.scope === "class" ? input.classId || null : null,
    created_by: user.id,
  });
  if (error) throw new Error(error.message);
  revalidateCalendars();
}

export async function updateCalendarEvent(
  id: string,
  fields: Partial<{
    title: string;
    description: string | null;
    venue: string | null;
    start_at: string;
    end_at: string | null;
  }>
) {
  const supabase = await createClient();
  const { error } = await supabase.from("calendar_events").update(fields).eq("id", id);
  if (error) throw new Error(error.message);
  revalidateCalendars();
}

export async function deleteCalendarEvent(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("calendar_events").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidateCalendars();
}
