import { createClient } from "@/lib/supabase/server";
import { AssignmentForm } from "@/components/homework/AssignmentForm";

export default async function NewAssignmentPage() {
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

  const { data: term } = await supabase.from("terms").select("id").eq("is_current", true).maybeSingle();

  if (!term) {
    return <p className="text-sm text-slate-500">No current term is set.</p>;
  }

  const options = (classSubjects ?? []).map((cs) => ({
    id: cs.id,
    label: `${cs.subjects?.name} — ${cs.classes?.name} ${cs.classes?.arm ?? ""}`,
  }));

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Post Assignment</h1>
      <AssignmentForm classSubjects={options} termId={term.id} />
    </div>
  );
}
