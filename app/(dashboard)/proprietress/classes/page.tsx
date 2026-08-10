import { createClient } from "@/lib/supabase/server";
import { ClassesManager } from "@/components/classes/ClassesManager";

export default async function ClassesPage() {
  const supabase = await createClient();
  const [{ data: classes }, { data: teachers }] = await Promise.all([
    supabase.from("classes").select("id, name, arm, class_teacher_id, is_active").eq("is_active", true).order("name"),
    supabase.from("profiles").select("id, full_name").eq("role", "class_teacher").order("full_name"),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Classes</h1>
      <ClassesManager classes={classes ?? []} teachers={teachers ?? []} />
    </div>
  );
}
