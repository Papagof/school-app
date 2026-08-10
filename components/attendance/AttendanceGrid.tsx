"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { markAttendance } from "@/app/actions/attendance";
import type { Enums } from "@/types/database.types";

type Pupil = { id: string; first_name: string; last_name: string };
type ExistingRecord = { pupil_id: string; status: Enums<"attendance_status"> };

const STATUSES: Enums<"attendance_status">[] = ["present", "absent", "late", "excused"];

export function AttendanceGrid({
  classId,
  date,
  pupils,
  existing,
}: {
  classId: string;
  date: string;
  pupils: Pupil[];
  existing: ExistingRecord[];
}) {
  const router = useRouter();
  const initial = new Map(existing.map((e) => [e.pupil_id, e.status]));
  const [statuses, setStatuses] = useState<Map<string, Enums<"attendance_status">>>(
    new Map(pupils.map((p) => [p.id, initial.get(p.id) ?? "present"]))
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function setStatus(pupilId: string, status: Enums<"attendance_status">) {
    setStatuses((prev) => new Map(prev).set(pupilId, status));
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      await markAttendance(
        classId,
        date,
        pupils.map((p) => ({ pupilId: p.id, status: statuses.get(p.id) ?? "present" }))
      );
      setMessage("Attendance saved.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pupil</th>
              {STATUSES.map((s) => (
                <th key={s} className="px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pupils.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-2 text-slate-900">
                  {p.last_name}, {p.first_name}
                </td>
                {STATUSES.map((s) => (
                  <td key={s} className="px-4 py-2 text-center">
                    <input
                      type="radio"
                      name={`status-${p.id}`}
                      checked={statuses.get(p.id) === s}
                      onChange={() => setStatus(p.id, s)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save attendance"}
      </button>
      {message && <p className="text-sm text-green-700">{message}</p>}
    </div>
  );
}
