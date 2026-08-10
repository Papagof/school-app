import { createClient } from "@/lib/supabase/server";
import { ClockInOutCard } from "@/components/staff/ClockInOutCard";

export default async function MyAttendancePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: todayRecord }, { data: history }] = await Promise.all([
    supabase
      .from("staff_attendance")
      .select("clock_in, clock_out")
      .eq("profile_id", user!.id)
      .eq("date", today)
      .maybeSingle(),
    supabase
      .from("staff_attendance")
      .select("date, clock_in, clock_out, status")
      .eq("profile_id", user!.id)
      .order("date", { ascending: false })
      .limit(30),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">My Attendance</h1>
      <ClockInOutCard today={todayRecord} />

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Clock in</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Clock out</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(history ?? []).map((h) => (
              <tr key={h.date}>
                <td className="px-4 py-2 text-slate-700">{h.date}</td>
                <td className="px-4 py-2 text-slate-700">{h.clock_in ? new Date(h.clock_in).toLocaleTimeString() : "-"}</td>
                <td className="px-4 py-2 text-slate-700">{h.clock_out ? new Date(h.clock_out).toLocaleTimeString() : "-"}</td>
                <td className="px-4 py-2 capitalize text-slate-700">{h.status}</td>
              </tr>
            ))}
            {(history ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  No attendance recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
