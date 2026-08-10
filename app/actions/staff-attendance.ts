"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export async function clockIn(lat?: number, lng?: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("staff_attendance").upsert(
    {
      profile_id: user.id,
      date: today(),
      clock_in: new Date().toISOString(),
      clock_in_lat: lat ?? null,
      clock_in_lng: lng ?? null,
      marked_by: user.id,
    },
    { onConflict: "profile_id,date" }
  );
  if (error) throw new Error(error.message);
  revalidatePath("/staff/attendance");
}

export async function clockOut() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase
    .from("staff_attendance")
    .update({ clock_out: new Date().toISOString() })
    .eq("profile_id", user.id)
    .eq("date", today());
  if (error) throw new Error(error.message);
  revalidatePath("/staff/attendance");
}

export async function markStaffAttendance(
  profileId: string,
  date: string,
  status: Enums<"attendance_status">
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase.from("staff_attendance").upsert(
    { profile_id: profileId, date, status, marked_by: user?.id },
    { onConflict: "profile_id,date" }
  );
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/staff/attendance-register");
  revalidatePath("/admin/staff/attendance-register");
}

export async function requestLeave(input: {
  leaveType: Enums<"leave_type">;
  startDate: string;
  endDate: string;
  reason?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("leave_requests").insert({
    profile_id: user.id,
    leave_type: input.leaveType,
    start_date: input.startDate,
    end_date: input.endDate,
    reason: input.reason || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/staff/leave");
}

export async function withdrawLeaveRequest(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("leave_requests").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/staff/leave");
}

export async function reviewLeaveRequest(id: string, status: "approved" | "declined") {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("leave_requests")
    .update({ status, reviewed_by: user?.id, reviewed_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/staff/leave-requests");
  revalidatePath("/admin/staff/leave-requests");
}
