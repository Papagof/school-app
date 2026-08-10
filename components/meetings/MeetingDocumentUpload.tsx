"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { uploadMeetingDocument } from "@/app/actions/meetings";

type Doc = { id: string; file_name: string | null; storage_path: string };

export function MeetingDocumentUpload({ meetingId, documents, canUpload }: { meetingId: string; documents: Doc[]; canUpload: boolean }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload() {
    if (!file) return;
    setError(null);
    setSaving(true);
    try {
      const supabase = createClient();
      const path = `${meetingId}/${file.name}`;
      const { error: uploadError } = await supabase.storage.from("meeting-documents").upload(path, file, { upsert: true });
      if (uploadError) throw new Error(uploadError.message);
      await uploadMeetingDocument(meetingId, path, file.name);
      setFile(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h2 className="text-sm font-semibold text-slate-900">Documents</h2>
      <ul className="mt-2 space-y-1 text-sm">
        {documents.map((d) => (
          <li key={d.id}>
            <span className="text-slate-700">{d.file_name}</span>
          </li>
        ))}
        {documents.length === 0 && <p className="text-slate-500">No documents yet.</p>}
      </ul>
      {canUpload && (
        <div className="mt-2 flex items-center gap-2">
          <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-xs" />
          <button
            onClick={handleUpload}
            disabled={saving}
            className="rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {saving ? "Uploading..." : "Upload"}
          </button>
          {error && <span className="text-xs text-red-600">{error}</span>}
        </div>
      )}
    </div>
  );
}
