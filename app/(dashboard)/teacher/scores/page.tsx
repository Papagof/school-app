import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function ScoresIndexPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: myClasses } = await supabase.from("classes").select("id").eq("class_teacher_id", user!.id);
  const classIds = (myClasses ?? []).map((c) => c.id);

  const { data: classSubjects } = await supabase
    .from("class_subjects")
    .select("id, subjects(name), classes(name, arm)")
    .eq("is_active", true)
    .or(`subject_teacher_id.eq.${user!.id}${classIds.length > 0 ? "," + classIds.map((id) => `class_id.eq.${id}`).join(",") : ""}`);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Scores</h1>
      <div className="rounded-lg border border-slate-200 bg-white">
        <ul className="divide-y divide-slate-100">
          {(classSubjects ?? []).map((cs) => (
            <li key={cs.id}>
              <Link href={`/teacher/scores/${cs.id}`} className="block px-4 py-3 text-sm hover:bg-slate-50">
                <span className="font-medium text-slate-900">{cs.subjects?.name}</span>{" "}
                <span className="text-slate-500">
                  — {cs.classes?.name} {cs.classes?.arm ?? ""}
                </span>
              </Link>
            </li>
          ))}
          {(classSubjects ?? []).length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">No subjects assigned yet.</li>}
        </ul>
      </div>
    </div>
  );
}
