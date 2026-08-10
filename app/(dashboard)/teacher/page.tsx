import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function TeacherHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: myClasses }, { data: mySubjects }] = await Promise.all([
    supabase.from("classes").select("id, name, arm").eq("class_teacher_id", user!.id).eq("is_active", true),
    supabase
      .from("class_subjects")
      .select("id, subjects(name), classes(name, arm)")
      .eq("subject_teacher_id", user!.id)
      .eq("is_active", true),
  ]);

  const classIds = (myClasses ?? []).map((c) => c.id);
  const { count: pupilCount } =
    classIds.length > 0
      ? await supabase.from("pupils").select("id", { count: "exact", head: true }).in("class_id", classIds).eq("status", "active")
      : { count: 0 };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">My Class</h1>

      {(myClasses ?? []).length > 0 && (
        <section className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Classes you lead</h2>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
            {(myClasses ?? []).map((c) => (
              <li key={c.id}>
                {c.name}
                {c.arm ? ` ${c.arm}` : ""} — {pupilCount ?? 0} pupils
              </li>
            ))}
          </ul>
          <div className="mt-3 flex gap-3 text-sm">
            <Link href="/teacher/attendance" className="text-slate-900 underline">
              Mark attendance
            </Link>
            <Link href="/teacher/report-cards" className="text-slate-900 underline">
              Report cards
            </Link>
          </div>
        </section>
      )}

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Subjects you teach</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {(mySubjects ?? []).map((cs) => (
            <li key={cs.id}>
              <Link href={`/teacher/scores/${cs.id}`} className="text-slate-700 hover:underline">
                {cs.subjects?.name} — {cs.classes?.name} {cs.classes?.arm ?? ""}
              </Link>
            </li>
          ))}
          {(mySubjects ?? []).length === 0 && <p className="text-sm text-slate-500">No subjects assigned yet.</p>}
        </ul>
      </section>
    </div>
  );
}
