import { createClient } from "@/lib/supabase/server";
import { AttendanceGrid } from "@/components/attendance/AttendanceGrid";

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; classId?: string }>;
}) {
  const { date: dateParam, classId: classIdParam } = await searchParams;
  const date = dateParam ?? new Date().toISOString().slice(0, 10);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: myClasses } = await supabase
    .from("classes")
    .select("id, name, arm")
    .eq("class_teacher_id", user!.id)
    .eq("is_active", true);

  const classId = classIdParam ?? myClasses?.[0]?.id;

  if (!classId) {
    return <p className="text-sm text-slate-500">You are not assigned as a class teacher.</p>;
  }

  const [{ data: pupils }, { data: existing }] = await Promise.all([
    supabase.from("pupils").select("id, first_name, last_name").eq("class_id", classId).eq("status", "active").order("last_name"),
    supabase.from("attendance_records").select("pupil_id, status").eq("class_id", classId).eq("date", date),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Attendance</h1>

      <form method="get" className="flex items-center gap-3">
        {(myClasses ?? []).length > 1 && (
          <select name="classId" defaultValue={classId} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
            {(myClasses ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.arm ? ` ${c.arm}` : ""}
              </option>
            ))}
          </select>
        )}
        <input type="date" name="date" defaultValue={date} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
          Go
        </button>
      </form>

      <AttendanceGrid classId={classId} date={date} pupils={pupils ?? []} existing={existing ?? []} />
    </div>
  );
}
