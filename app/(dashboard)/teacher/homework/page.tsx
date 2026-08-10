import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function TeacherHomeworkPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: myClasses } = await supabase.from("classes").select("id").eq("class_teacher_id", user!.id);
  const classIds = (myClasses ?? []).map((c) => c.id);

  const { data: classSubjects } = await supabase
    .from("class_subjects")
    .select("id")
    .eq("is_active", true)
    .or(`subject_teacher_id.eq.${user!.id}${classIds.length > 0 ? "," + classIds.map((id) => `class_id.eq.${id}`).join(",") : ""}`);
  const classSubjectIds = (classSubjects ?? []).map((cs) => cs.id);

  const { data: assignments } =
    classSubjectIds.length > 0
      ? await supabase
          .from("assignments")
          .select("id, title, due_date, class_subjects(subjects(name), classes(name, arm))")
          .in("class_subject_id", classSubjectIds)
          .order("due_date", { ascending: false })
      : { data: [] };

  const assignmentIds = (assignments ?? []).map((a) => a.id);
  const { data: submissions } =
    assignmentIds.length > 0
      ? await supabase.from("assignment_submissions").select("assignment_id, status").in("assignment_id", assignmentIds)
      : { data: [] };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Homework</h1>
        <Link href="/teacher/homework/new" className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800">
          Post assignment
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Title</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class / Subject</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Due</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(assignments ?? []).map((a) => {
              const count = (submissions ?? []).filter((s) => s.assignment_id === a.id && s.status !== "pending").length;
              return (
                <tr key={a.id}>
                  <td className="px-4 py-2">
                    <Link href={`/teacher/homework/${a.id}`} className="text-slate-900 hover:underline">
                      {a.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-slate-700">
                    {a.class_subjects?.subjects?.name} — {a.class_subjects?.classes?.name} {a.class_subjects?.classes?.arm ?? ""}
                  </td>
                  <td className="px-4 py-2 text-slate-700">{a.due_date}</td>
                  <td className="px-4 py-2 text-slate-700">{count}</td>
                </tr>
              );
            })}
            {(assignments ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  No assignments posted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
