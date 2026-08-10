import { createClient } from "@/lib/supabase/server";

export default async function ParentAttendancePage({
  params,
}: {
  params: Promise<{ pupilId: string }>;
}) {
  const { pupilId } = await params;
  const supabase = await createClient();

  const { data: pupil } = await supabase.from("pupils").select("first_name, last_name").eq("id", pupilId).single();
  const { data: records } = await supabase
    .from("attendance_records")
    .select("date, status")
    .eq("pupil_id", pupilId)
    .order("date", { ascending: false })
    .limit(60);

  const counts = { present: 0, absent: 0, late: 0, excused: 0 };
  for (const r of records ?? []) counts[r.status as keyof typeof counts]++;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">
        {pupil?.first_name} {pupil?.last_name} — Attendance
      </h1>

      <div className="grid grid-cols-4 gap-3">
        {Object.entries(counts).map(([status, count]) => (
          <div key={status} className="rounded-lg border border-slate-200 bg-white p-3 text-center">
            <p className="text-lg font-semibold text-slate-900">{count}</p>
            <p className="text-xs capitalize text-slate-500">{status}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Date</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(records ?? []).map((r) => (
              <tr key={r.date}>
                <td className="px-4 py-2 text-slate-700">{r.date}</td>
                <td className="px-4 py-2 capitalize text-slate-700">{r.status}</td>
              </tr>
            ))}
            {(records ?? []).length === 0 && (
              <tr>
                <td colSpan={2} className="px-4 py-6 text-center text-slate-500">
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
