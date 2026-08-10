"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { gradeSubmission } from "@/app/actions/homework";
import type { Enums } from "@/types/database.types";

type Pupil = { id: string; first_name: string; last_name: string };
type Submission = {
  pupil_id: string;
  status: Enums<"submission_status">;
  submitted_at: string | null;
  score: number | null;
  teacher_remark: string | null;
  attachment_path: string | null;
};

export function SubmissionStatusTable({
  assignmentId,
  pupils,
  submissions,
  maxScore,
}: {
  assignmentId: string;
  pupils: Pupil[];
  submissions: Submission[];
  maxScore: number | null;
}) {
  const router = useRouter();
  const [grading, setGrading] = useState<string | null>(null);
  const [scoreInput, setScoreInput] = useState<Record<string, string>>({});
  const [remarkInput, setRemarkInput] = useState<Record<string, string>>({});

  async function handleGrade(pupilId: string) {
    const score = Number(scoreInput[pupilId]);
    if (Number.isNaN(score)) return;
    setGrading(pupilId);
    try {
      await gradeSubmission(assignmentId, pupilId, score, remarkInput[pupilId]);
      router.refresh();
    } finally {
      setGrading(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pupil</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Score {maxScore ? `/ ${maxScore}` : ""}
            </th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Remark</th>
            <th></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {pupils.map((p) => {
            const submission = submissions.find((s) => s.pupil_id === p.id);
            return (
              <tr key={p.id}>
                <td className="px-4 py-2 text-slate-900">
                  {p.last_name}, {p.first_name}
                </td>
                <td className="px-4 py-2 capitalize text-slate-700">{submission?.status ?? "pending"}</td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    defaultValue={submission?.score ?? ""}
                    onChange={(e) => setScoreInput((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="w-20 rounded-md border border-slate-300 px-2 py-1"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    defaultValue={submission?.teacher_remark ?? ""}
                    onChange={(e) => setRemarkInput((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    className="w-40 rounded-md border border-slate-300 px-2 py-1"
                  />
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleGrade(p.id)}
                    disabled={grading === p.id || !submission}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  >
                    Save grade
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
