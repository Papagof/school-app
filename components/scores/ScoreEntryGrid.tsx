"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertScores } from "@/app/actions/scores";

type Pupil = { id: string; first_name: string; last_name: string };
type Component = { id: string; name: string; max_score: number };
type ExistingScore = { pupil_id: string; assessment_component_id: string; score: number };

export function ScoreEntryGrid({
  classSubjectId,
  termId,
  pupils,
  components,
  existing,
}: {
  classSubjectId: string;
  termId: string;
  pupils: Pupil[];
  components: Component[];
  existing: ExistingScore[];
}) {
  const router = useRouter();
  const key = (pupilId: string, componentId: string) => `${pupilId}:${componentId}`;
  const initial = new Map(existing.map((e) => [key(e.pupil_id, e.assessment_component_id), e.score]));
  const [scores, setScores] = useState<Map<string, number>>(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function setScore(pupilId: string, componentId: string, value: number) {
    setScores((prev) => new Map(prev).set(key(pupilId, componentId), value));
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);
    try {
      const entries = pupils.flatMap((p) =>
        components.map((c) => ({
          pupilId: p.id,
          assessmentComponentId: c.id,
          score: scores.get(key(p.id, c.id)) ?? 0,
        }))
      );
      await upsertScores(classSubjectId, termId, entries);
      setMessage("Scores saved.");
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
              {components.map((c) => (
                <th key={c.id} className="px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {c.name} ({c.max_score})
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
                {components.map((c) => (
                  <td key={c.id} className="px-2 py-1 text-center">
                    <input
                      type="number"
                      min={0}
                      max={c.max_score}
                      value={scores.get(key(p.id, c.id)) ?? ""}
                      onChange={(e) => setScore(p.id, c.id, Number(e.target.value))}
                      className="w-16 rounded-md border border-slate-300 px-2 py-1 text-center"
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
        {saving ? "Saving..." : "Save scores"}
      </button>
      {message && <p className="text-sm text-green-700">{message}</p>}
    </div>
  );
}
