import { createClient } from "@/lib/supabase/server";
import { StaffAttendanceRegister } from "@/components/staff/StaffAttendanceRegister";
import { AttendanceTrendPanel } from "@/components/staff/AttendanceTrendPanel";

export default async function AdminStaffAttendanceRegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date: dateParam } = await searchParams;
  const date = dateParam ?? new Date().toISOString().slice(0, 10);

  const supabase = await createClient();
  const [{ data: staff }, { data: records }, { data: trend }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, role")
      .in("role", ["class_teacher", "subject_teacher", "admin", "bus_driver_attendant"])
      .order("full_name"),
    supabase.from("staff_attendance").select("profile_id, status, clock_in, clock_out").eq("date", date),
    supabase.from("v_staff_attendance_trend").select("profile_id, late_count, absent_count, total_marked_days"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Staff Attendance Register</h1>

      <form method="get" className="flex items-center gap-3">
        <input type="date" name="date" defaultValue={date} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
          Go
        </button>
      </form>

      <StaffAttendanceRegister date={date} staff={staff ?? []} records={records ?? []} />
      <AttendanceTrendPanel trend={trend ?? []} staff={staff ?? []} />
    </div>
  );
}
