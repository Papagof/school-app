import { createClient } from "@/lib/supabase/server";
import { PromotePupilsForm } from "@/components/pupils/PromotePupilsForm";

export default async function PromotePupilsPage() {
  const supabase = await createClient();
  const [{ data: classes }, { data: pupils }] = await Promise.all([
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
    supabase.from("pupils").select("id, first_name, last_name, class_id").eq("status", "active").order("last_name"),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Promote Pupils</h1>
      <p className="text-sm text-slate-500">Move a group of pupils from one class to the next at the end of a session.</p>
      <PromotePupilsForm classes={classes ?? []} pupils={pupils ?? []} />
    </div>
  );
}
