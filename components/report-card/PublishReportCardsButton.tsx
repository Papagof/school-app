"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { publishReportCards } from "@/app/actions/scores";

export function PublishReportCardsButton({ termId, classId }: { termId: string; classId: string }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleClick() {
    setSaving(true);
    setMessage(null);
    try {
      await publishReportCards(termId, classId);
      setMessage("Report cards published.");
      router.refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleClick}
        disabled={saving}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Publishing..." : "Publish report cards for this term"}
      </button>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </div>
  );
}
