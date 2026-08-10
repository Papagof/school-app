import { createClient } from "@/lib/supabase/server";
import { LeaveRequestForm } from "@/components/staff/LeaveRequestForm";

export default async function MyLeavePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: history } = await supabase
    .from("leave_requests")
    .select("id, leave_type, start_date, end_date, reason, status")
    .eq("profile_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">My Leave</h1>
      <LeaveRequestForm history={history ?? []} />
    </div>
  );
}
