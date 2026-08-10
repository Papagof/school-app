"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

export async function markAttendance(
  classId: string,
  date: string,
  records: { pupilId: string; status: Enums<"attendance_status"> }[]
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const rows = records.map((r) => ({
    pupil_id: r.pupilId,
    class_id: classId,
    date,
    status: r.status,
    marked_by: user?.id,
  }));

  const { error } = await supabase
    .from("attendance_records")
    .upsert(rows, { onConflict: "pupil_id,date" });
  if (error) throw new Error(error.message);

  revalidatePath("/teacher/attendance");
}
