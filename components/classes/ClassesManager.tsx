"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClass, updateClass } from "@/app/actions/classes";

type TeacherOption = { id: string; full_name: string };
type ClassRow = { id: string; name: string; arm: string | null; class_teacher_id: string | null; is_active: boolean };

export function ClassesManager({ classes, teachers }: { classes: ClassRow[]; teachers: TeacherOption[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [arm, setArm] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreate() {
    setError(null);
    if (!name) {
      setError("Class name is required.");
      return;
    }
    setSaving(true);
    try {
      await createClass({ name, arm: arm || undefined, classTeacherId: teacherId || undefined });
      setName("");
      setArm("");
      setTeacherId("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAssignTeacher(classId: string, newTeacherId: string) {
    await updateClass(classId, { class_teacher_id: newTeacherId || null });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Add class</h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Primary 1"
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Arm (optional)</label>
            <input
              value={arm}
              onChange={(e) => setArm(e.target.value)}
              placeholder="A"
              className="mt-1 w-20 rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Class teacher</label>
            <select
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Unassigned</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleCreate}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add class"}
          </button>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class teacher</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {classes.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-2 text-slate-900">
                  {c.name}
                  {c.arm ? ` ${c.arm}` : ""}
                </td>
                <td className="px-4 py-2">
                  <select
                    defaultValue={c.class_teacher_id ?? ""}
                    onChange={(e) => handleAssignTeacher(c.id, e.target.value)}
                    className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                  >
                    <option value="">Unassigned</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
