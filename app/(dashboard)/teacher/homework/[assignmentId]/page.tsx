import { createClient } from "@/lib/supabase/server";
import { SubmissionStatusTable } from "@/components/homework/SubmissionStatusTable";

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ assignmentId: string }>;
}) {
  const { assignmentId } = await params;
  const supabase = await createClient();

  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, title, instructions, due_date, max_score, class_subject_id, class_subjects(class_id, subjects(name), classes(name, arm))")
    .eq("id", assignmentId)
    .single();

  if (!assignment) {
    return <p className="text-sm text-slate-500">Not found.</p>;
  }

  const [{ data: pupils }, { data: submissions }] = await Promise.all([
    supabase
      .from("pupils")
      .select("id, first_name, last_name")
      .eq("class_id", assignment.class_subjects!.class_id)
      .eq("status", "active")
      .order("last_name"),
    supabase
      .from("assignment_submissions")
      .select("pupil_id, status, submitted_at, score, teacher_remark, attachment_path")
      .eq("assignment_id", assignmentId),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{assignment.title}</h1>
        <p className="text-sm text-slate-500">
          {assignment.class_subjects?.subjects?.name} — {assignment.class_subjects?.classes?.name} {assignment.class_subjects?.classes?.arm ?? ""} · Due{" "}
          {assignment.due_date}
        </p>
        {assignment.instructions && <p className="mt-2 text-sm text-slate-700">{assignment.instructions}</p>}
      </div>
      <SubmissionStatusTable
        assignmentId={assignmentId}
        pupils={pupils ?? []}
        submissions={submissions ?? []}
        maxScore={assignment.max_score}
      />
    </div>
  );
}
