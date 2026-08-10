import { createClient } from "@/lib/supabase/server";
import { SubmissionUploadForm } from "@/components/homework/SubmissionUploadForm";

export default async function ParentHomeworkPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: guardian } = await supabase.from("guardians").select("id").eq("profile_id", user!.id).maybeSingle();
  if (!guardian) {
    return <p className="text-sm text-slate-500">Your account is not linked to a pupil yet. Contact the school office.</p>;
  }

  const { data: links } = await supabase
    .from("pupil_guardians")
    .select("pupils(id, first_name, last_name, class_id)")
    .eq("guardian_id", guardian.id);
  const pupils = (links ?? []).map((l) => l.pupils).filter((p): p is NonNullable<typeof p> => !!p);

  const { data: term } = await supabase.from("terms").select("id").eq("is_current", true).maybeSingle();

  const today = new Date().toISOString().slice(0, 10);

  const sections = [];
  for (const pupil of pupils) {
    if (!pupil.class_id || !term) continue;
    const { data: classSubjects } = await supabase.from("class_subjects").select("id, subjects(name)").eq("class_id", pupil.class_id);
    const classSubjectIds = (classSubjects ?? []).map((cs) => cs.id);
    if (classSubjectIds.length === 0) continue;

    const { data: assignments } = await supabase
      .from("assignments")
      .select("id, title, due_date, max_score, class_subject_id")
      .in("class_subject_id", classSubjectIds)
      .eq("term_id", term.id)
      .order("due_date");

    const assignmentIds = (assignments ?? []).map((a) => a.id);
    const { data: submissions } =
      assignmentIds.length > 0
        ? await supabase
            .from("assignment_submissions")
            .select("assignment_id, status, score, teacher_remark")
            .in("assignment_id", assignmentIds)
            .eq("pupil_id", pupil.id)
        : { data: [] };

    sections.push({
      pupil,
      items: (assignments ?? []).map((a) => {
        const submission = (submissions ?? []).find((s) => s.assignment_id === a.id);
        const subjectName = classSubjects?.find((cs) => cs.id === a.class_subject_id)?.subjects?.name ?? "";
        let bucket: "overdue" | "pending" | "submitted" = "pending";
        if (submission && submission.status !== "pending") bucket = "submitted";
        else if (a.due_date < today) bucket = "overdue";
        return { assignment: a, subjectName, submission, bucket };
      }),
    });
  }

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-slate-900">Homework</h1>

      {sections.map(({ pupil, items }) => (
        <div key={pupil.id} className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">
            {pupil.first_name} {pupil.last_name}
          </h2>

          {(["overdue", "pending", "submitted"] as const).map((bucket) => {
            const bucketItems = items.filter((i) => i.bucket === bucket);
            if (bucketItems.length === 0) return null;
            return (
              <div key={bucket}>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{bucket}</p>
                <ul className="mt-1 space-y-2">
                  {bucketItems.map(({ assignment, subjectName, submission }) => (
                    <li key={assignment.id} className="rounded-md border border-slate-200 bg-white p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {assignment.title} <span className="font-normal text-slate-500">({subjectName})</span>
                          </p>
                          <p className="text-xs text-slate-500">Due {assignment.due_date}</p>
                        </div>
                        {submission?.status === "graded" ? (
                          <p className="text-sm text-slate-900">
                            {submission.score}
                            {assignment.max_score ? `/${assignment.max_score}` : ""}
                          </p>
                        ) : (
                          <SubmissionUploadForm assignmentId={assignment.id} classSubjectId={assignment.class_subject_id} pupilId={pupil.id} />
                        )}
                      </div>
                      {submission?.teacher_remark && <p className="mt-1 text-xs text-slate-600">Remark: {submission.teacher_remark}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

          {items.length === 0 && <p className="text-sm text-slate-500">No homework this term.</p>}
        </div>
      ))}

      {sections.length === 0 && <p className="text-sm text-slate-500">No children linked to your account yet.</p>}
    </div>
  );
}
