"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createAssignment } from "@/app/actions/homework";

type ClassSubjectOption = { id: string; label: string };

export function AssignmentForm({ classSubjects, termId }: { classSubjects: ClassSubjectOption[]; termId: string }) {
  const router = useRouter();
  const [classSubjectId, setClassSubjectId] = useState(classSubjects[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [maxScore, setMaxScore] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    if (!classSubjectId || !title || !dueDate) {
      setError("Class/subject, title, and due date are required.");
      return;
    }
    setSaving(true);
    try {
      const assignmentId = crypto.randomUUID();
      let attachmentPath: string | undefined;

      if (file) {
        const supabase = createClient();
        const path = `${classSubjectId}/${assignmentId}/brief/${file.name}`;
        const { error: uploadError } = await supabase.storage.from("homework").upload(path, file);
        if (uploadError) throw new Error(uploadError.message);
        attachmentPath = path;
      }

      await createAssignment({
        id: assignmentId,
        classSubjectId,
        termId,
        title,
        instructions: instructions || undefined,
        attachmentPath,
        dueDate,
        maxScore: maxScore ? Number(maxScore) : undefined,
      });
      router.push("/teacher/homework");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-3 rounded-lg border border-slate-200 bg-white p-4">
      <div>
        <label className="block text-xs font-medium text-slate-700">Class / Subject</label>
        <select value={classSubjectId} onChange={(e) => setClassSubjectId(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
          {classSubjects.map((cs) => (
            <option key={cs.id} value={cs.id}>
              {cs.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Title</label>
        <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Instructions</label>
        <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={3} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-700">Due date</label>
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700">Max score (optional)</label>
          <input type="number" value={maxScore} onChange={(e) => setMaxScore(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Attachment (optional)</label>
        <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="mt-1 w-full text-sm" />
      </div>
      <button
        onClick={handleSubmit}
        disabled={saving}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Posting..." : "Post assignment"}
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
