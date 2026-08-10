"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertAffectiveRatings } from "@/app/actions/scores";

type Pupil = { id: string; first_name: string; last_name: string };
type Trait = { id: string; name: string };
type Existing = { pupil_id: string; trait_id: string; rating: number };

export function AffectiveRatingsGrid({
  termId,
  pupils,
  traits,
  existing,
}: {
  termId: string;
  pupils: Pupil[];
  traits: Trait[];
  existing: Existing[];
}) {
  const router = useRouter();
  const key = (pupilId: string, traitId: string) => `${pupilId}:${traitId}`;
  const [ratings, setRatings] = useState<Map<string, number>>(
    new Map(existing.map((e) => [key(e.pupil_id, e.trait_id), e.rating]))
  );
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const entries = pupils.flatMap((p) =>
        traits.map((t) => ({ pupilId: p.id, traitId: t.id, rating: ratings.get(key(p.id, t.id)) ?? 3 }))
      );
      await upsertAffectiveRatings(termId, entries);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  if (traits.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-3 py-2 text-left font-semibold uppercase text-slate-500">Pupil</th>
              {traits.map((t) => (
                <th key={t.id} className="px-2 py-2 text-center font-semibold uppercase text-slate-500">
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pupils.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-1.5 text-slate-900">
                  {p.last_name}, {p.first_name}
                </td>
                {traits.map((t) => (
                  <td key={t.id} className="px-2 py-1 text-center">
                    <select
                      value={ratings.get(key(p.id, t.id)) ?? 3}
                      onChange={(e) => setRatings((prev) => new Map(prev).set(key(p.id, t.id), Number(e.target.value)))}
                      className="rounded border border-slate-300 px-1 py-0.5"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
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
        {saving ? "Saving..." : "Save ratings"}
      </button>
    </div>
  );
}
