"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setMeetingMinutes } from "@/app/actions/meetings";

export function MinutesEditor({
  meetingId,
  initialSummary,
  initialResolutions,
}: {
  meetingId: string;
  initialSummary: string | null;
  initialResolutions: string | null;
}) {
  const router = useRouter();
  const [summary, setSummary] = useState(initialSummary ?? "");
  const [resolutions, setResolutions] = useState(initialResolutions ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await setMeetingMinutes(meetingId, summary, resolutions);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-2">
      <div>
        <label className="block text-xs font-medium text-slate-700">Minutes summary</label>
        <textarea value={summary} onChange={(e) => setSummary(e.target.value)} rows={4} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Resolutions / action items</label>
        <textarea value={resolutions} onChange={(e) => setResolutions(e.target.value)} rows={2} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save minutes"}
      </button>
    </div>
  );
}
