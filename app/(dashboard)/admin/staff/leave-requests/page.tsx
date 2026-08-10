import { createClient } from "@/lib/supabase/server";
import { LeaveRequestsQueue } from "@/components/staff/LeaveRequestsQueue";

export default async function AdminStaffLeaveRequestsPage() {
  const supabase = await createClient();
  const { data: requests } = await supabase
    .from("leave_requests")
    .select("id, leave_type, start_date, end_date, reason, status, profiles!leave_requests_profile_id_fkey(full_name)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Leave Requests</h1>
      <LeaveRequestsQueue requests={requests ?? []} />
    </div>
  );
}
