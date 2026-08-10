import { createClient } from "@/lib/supabase/server";
import { NewPupilForm } from "@/components/pupils/NewPupilForm";

export default async function NewPupilPage() {
  const supabase = await createClient();
  const { data: classes } = await supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Add Pupil</h1>
      <NewPupilForm classes={classes ?? []} />
    </div>
  );
}
