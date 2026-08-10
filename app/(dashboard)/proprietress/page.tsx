import { createClient } from "@/lib/supabase/server";

export default async function ProprietressOverviewPage() {
  const supabase = await createClient();

  const [
    { count: pupilCount },
    { count: classCount },
    { count: staffCount },
    { data: currentTerm },
    { data: bills },
    { data: announcements },
  ] = await Promise.all([
    supabase.from("pupils").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("classes").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .in("role", ["class_teacher", "subject_teacher", "admin"]),
    supabase.from("terms").select("id, name, session_id").eq("is_current", true).maybeSingle(),
    supabase.from("fee_bills").select("total_amount, amount_paid"),
    supabase
      .from("announcements")
      .select("id, title, body, created_at, scope")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const totalExpected = (bills ?? []).reduce((sum, b) => sum + Number(b.total_amount), 0);
  const totalCollected = (bills ?? []).reduce((sum, b) => sum + Number(b.amount_paid), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Overview</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Active Pupils" value={pupilCount ?? 0} />
        <StatCard label="Classes" value={classCount ?? 0} />
        <StatCard label="Staff" value={staffCount ?? 0} />
        <StatCard label="Current Term" value={currentTerm?.name ?? "Not set"} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Fees Expected" value={`₦${totalExpected.toLocaleString()}`} />
        <StatCard label="Fees Collected" value={`₦${totalCollected.toLocaleString()}`} />
        <StatCard label="Outstanding" value={`₦${(totalExpected - totalCollected).toLocaleString()}`} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Recent announcements</h2>
        <ul className="mt-3 space-y-3">
          {(announcements ?? []).length === 0 && (
            <p className="text-sm text-slate-500">No announcements yet.</p>
          )}
          {(announcements ?? []).map((a) => (
            <li key={a.id} className="text-sm">
              <p className="font-medium text-slate-900">{a.title}</p>
              <p className="text-slate-500">{a.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}
