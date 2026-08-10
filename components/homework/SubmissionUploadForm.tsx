"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { submitAssignment } from "@/app/actions/homework";

export function SubmissionUploadForm({
  assignmentId,
  classSubjectId,
  pupilId,
}: {
  assignmentId: string;
  classSubjectId: string;
  pupilId: string;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const path = `${classSubjectId}/${assignmentId}/${pupilId}/${file.name}`;
      const { error: uploadError } = await supabase.storage.from("homework").upload(path, file, { upsert: true });
      if (uploadError) throw new Error(uploadError.message);

      await submitAssignment(assignmentId, pupilId, path);
      setFile(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs" />
      <button
        onClick={handleSubmit}
        disabled={saving}
        className="rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Uploading..." : "Submit"}
      </button>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
