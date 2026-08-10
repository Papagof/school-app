import { createClient } from "@/lib/supabase/server";
import { SubjectsManager } from "@/components/subjects/SubjectsManager";

export default async function SubjectsPage() {
  const supabase = await createClient();
  const [{ data: subjects }, { data: classes }, { data: teachers }, { data: classSubjects }] = await Promise.all([
    supabase.from("subjects").select("id, name, code").eq("is_active", true).order("name"),
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
    supabase
      .from("profiles")
      .select("id, full_name")
      .in("role", ["class_teacher", "subject_teacher"])
      .order("full_name"),
    supabase.from("class_subjects").select("id, class_id, subject_id, subject_teacher_id, is_active"),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Subjects</h1>
      <SubjectsManager
        subjects={subjects ?? []}
        classes={classes ?? []}
        teachers={teachers ?? []}
        classSubjects={classSubjects ?? []}
      />
    </div>
  );
}
