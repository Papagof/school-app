"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { promotePupils } from "@/app/actions/classes";

type ClassOption = { id: string; name: string; arm: string | null };
type PupilRow = { id: string; first_name: string; last_name: string; class_id: string | null };

export function PromotePupilsForm({ classes, pupils }: { classes: ClassOption[]; pupils: PupilRow[] }) {
  const router = useRouter();
  const [fromClassId, setFromClassId] = useState("");
  const [toClassId, setToClassId] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const classPupils = useMemo(() => pupils.filter((p) => p.class_id === fromClassId), [pupils, fromClassId]);

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  function toggleAll() {
    if (selected.size === classPupils.length) setSelected(new Set());
    else setSelected(new Set(classPupils.map((p) => p.id)));
  }

  async function handleSubmit() {
    setError(null);
    setSuccess(null);
    if (!fromClassId || !toClassId) {
      setError("Choose both the current class and the destination class.");
      return;
    }
    if (selected.size === 0) {
      setError("Select at least one pupil.");
      return;
    }
    setSaving(true);
    try {
      await promotePupils(fromClassId, toClassId, Array.from(selected));
      setSuccess(`Promoted ${selected.size} pupil(s).`);
      setSelected(new Set());
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700">From class</label>
          <select
            value={fromClassId}
            onChange={(e) => {
              setFromClassId(e.target.value);
              setSelected(new Set());
            }}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.arm ? ` ${c.arm}` : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">To class</label>
          <select
            value={toClassId}
            onChange={(e) => setToClassId(e.target.value)}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select class</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.arm ? ` ${c.arm}` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {fromClassId && (
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={classPupils.length > 0 && selected.size === classPupils.length}
                onChange={toggleAll}
              />
              Select all ({classPupils.length})
            </label>
          </div>
          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {classPupils.map((p) => (
              <li key={p.id} className="px-4 py-2">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={selected.has(p.id)} onChange={() => toggle(p.id)} />
                  {p.last_name}, {p.first_name}
                </label>
              </li>
            ))}
            {classPupils.length === 0 && <li className="px-4 py-4 text-sm text-slate-500">No active pupils in this class.</li>}
          </ul>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-green-700">{success}</p>}

      <button
        onClick={handleSubmit}
        disabled={saving}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Promoting..." : "Promote selected pupils"}
      </button>
    </div>
  );
}
