"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

const MEETING_PATHS = ["/proprietress/meetings", "/admin/meetings", "/teacher/meetings", "/parent/meetings"];
const CALENDAR_PATHS = ["/proprietress/calendar", "/admin/calendar", "/teacher/calendar", "/parent/calendar"];

function revalidateAll() {
  for (const path of [...MEETING_PATHS, ...CALENDAR_PATHS]) revalidatePath(path);
}

export async function createMeeting(input: {
  title: string;
  agenda?: string;
  venueOrLink?: string;
  startsAt: string;
  endsAt?: string;
  audienceScope: Enums<"meeting_audience_scope">;
  classId?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const classId = input.audienceScope === "class_parents" ? input.classId || null : null;

  const { data: event, error: eventError } = await supabase
    .from("calendar_events")
    .insert({
      title: input.title,
      description: input.agenda || null,
      venue: input.venueOrLink || null,
      start_at: input.startsAt,
      end_at: input.endsAt || null,
      scope: classId ? "class" : "school_wide",
      class_id: classId,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (eventError) throw new Error(eventError.message);

  const { error } = await supabase.from("meetings").insert({
    title: input.title,
    agenda: input.agenda || null,
    venue_or_link: input.venueOrLink || null,
    starts_at: input.startsAt,
    ends_at: input.endsAt || null,
    audience_scope: input.audienceScope,
    class_id: classId,
    created_by: user.id,
    calendar_event_id: event.id,
  });
  if (error) throw new Error(error.message);

  revalidateAll();
}

export async function rsvpToMeeting(meetingId: string, response: Enums<"rsvp_response">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase
    .from("meeting_rsvps")
    .upsert({ meeting_id: meetingId, profile_id: user.id, response }, { onConflict: "meeting_id,profile_id" });
  if (error) throw new Error(error.message);
  revalidateAll();
}

export async function uploadMeetingDocument(meetingId: string, storagePath: string, fileName: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("meeting_documents").insert({
    meeting_id: meetingId,
    storage_path: storagePath,
    file_name: fileName,
    uploaded_by: user.id,
  });
  if (error) throw new Error(error.message);
  revalidateAll();
}

export async function setMeetingMinutes(meetingId: string, minutesSummary: string, resolutions?: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("meetings")
    .update({ minutes_summary: minutesSummary, resolutions: resolutions || null })
    .eq("id", meetingId);
  if (error) throw new Error(error.message);
  revalidateAll();
}
