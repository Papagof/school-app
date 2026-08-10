type TrendRow = { profile_id: string | null; late_count: number | null; absent_count: number | null; total_marked_days: number | null };
type StaffRow = { id: string; full_name: string };

export function AttendanceTrendPanel({ trend, staff }: { trend: TrendRow[]; staff: StaffRow[] }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Lateness / absence trend</h2>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase text-slate-500">
            <th className="py-1">Staff</th>
            <th className="py-1">Days marked</th>
            <th className="py-1">Late</th>
            <th className="py-1">Absent</th>
          </tr>
        </thead>
        <tbody>
          {staff.map((s) => {
            const t = trend.find((row) => row.profile_id === s.id);
            return (
              <tr key={s.id} className="border-t border-slate-100">
                <td className="py-1.5">{s.full_name}</td>
                <td className="py-1.5">{t?.total_marked_days ?? 0}</td>
                <td className="py-1.5">{t?.late_count ?? 0}</td>
                <td className="py-1.5">{t?.absent_count ?? 0}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
