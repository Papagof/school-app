"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setReportCardComments } from "@/app/actions/scores";

export function ReportCardCommentForm({
  reportCardId,
  initialComment,
  label,
  editable,
}: {
  reportCardId: string;
  initialComment: string | null;
  label: string;
  editable: boolean;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initialComment ?? "");
  const [saving, setSaving] = useState(false);

  if (!editable) {
    return (
      <p className="text-sm text-slate-700">
        <span className="font-medium">{label}: </span>
        {initialComment ?? "-"}
      </p>
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (label === "Class teacher") {
        await setReportCardComments(reportCardId, { classTeacherComment: value });
      } else {
        await setReportCardComments(reportCardId, { proprietressComment: value });
      }
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <label className="block text-xs font-medium text-slate-700">{label} comment</label>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={2}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
      <button
        onClick={handleSave}
        disabled={saving}
        className="mt-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save comment"}
      </button>
    </div>
  );
}
