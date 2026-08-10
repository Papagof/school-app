"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { markStaffAttendance } from "@/app/actions/staff-attendance";
import type { Enums } from "@/types/database.types";

type StaffRow = { id: string; full_name: string; role: string };
type AttendanceRow = { profile_id: string; status: Enums<"attendance_status">; clock_in: string | null; clock_out: string | null };

const STATUSES: Enums<"attendance_status">[] = ["present", "absent", "late", "excused"];

export function StaffAttendanceRegister({
  date,
  staff,
  records,
}: {
  date: string;
  staff: StaffRow[];
  records: AttendanceRow[];
}) {
  const router = useRouter();
  const [saving, setSaving] = useState<string | null>(null);

  async function handleMark(profileId: string, status: Enums<"attendance_status">) {
    setSaving(profileId);
    try {
      await markStaffAttendance(profileId, date, status);
      router.refresh();
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Staff</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Clock in/out</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {staff.map((s) => {
            const record = records.find((r) => r.profile_id === s.id);
            return (
              <tr key={s.id}>
                <td className="px-4 py-2 text-slate-900">{s.full_name}</td>
                <td className="px-4 py-2 text-slate-700">
                  {record?.clock_in ? new Date(record.clock_in).toLocaleTimeString() : "-"} /{" "}
                  {record?.clock_out ? new Date(record.clock_out).toLocaleTimeString() : "-"}
                </td>
                <td className="px-4 py-2">
                  <select
                    defaultValue={record?.status ?? "present"}
                    disabled={saving === s.id}
                    onChange={(e) => handleMark(s.id, e.target.value as Enums<"attendance_status">)}
                    className="rounded-md border border-slate-300 px-2 py-1 text-sm"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
