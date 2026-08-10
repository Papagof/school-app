import { createClient } from "@/lib/supabase/server";

export default async function AdminFeesOverviewPage() {
  const supabase = await createClient();

  const { data: bills } = await supabase
    .from("fee_bills")
    .select("total_amount, amount_paid, status, pupils(first_name, last_name, classes(name, arm))")
    .order("generated_at", { ascending: false });

  const totalExpected = (bills ?? []).reduce((sum, b) => sum + Number(b.total_amount), 0);
  const totalCollected = (bills ?? []).reduce((sum, b) => sum + Number(b.amount_paid), 0);

  const byClass = new Map<string, { expected: number; collected: number }>();
  for (const b of bills ?? []) {
    const label = b.pupils?.classes ? `${b.pupils.classes.name} ${b.pupils.classes.arm ?? ""}` : "Unassigned";
    const entry = byClass.get(label) ?? { expected: 0, collected: 0 };
    entry.expected += Number(b.total_amount);
    entry.collected += Number(b.amount_paid);
    byClass.set(label, entry);
  }

  const { data: recentPayments } = await supabase
    .from("payments")
    .select("id, amount, reference, paid_at, guardians(full_name)")
    .order("paid_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Fees Overview</h1>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total expected" value={`₦${totalExpected.toLocaleString()}`} />
        <StatCard label="Total collected" value={`₦${totalCollected.toLocaleString()}`} />
        <StatCard label="Outstanding" value={`₦${(totalExpected - totalCollected).toLocaleString()}`} />
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Class</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Expected</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Collected</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Outstanding</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.from(byClass.entries()).map(([label, v]) => (
              <tr key={label}>
                <td className="px-4 py-2 text-slate-900">{label}</td>
                <td className="px-4 py-2 text-slate-700">₦{v.expected.toLocaleString()}</td>
                <td className="px-4 py-2 text-slate-700">₦{v.collected.toLocaleString()}</td>
                <td className="px-4 py-2 text-slate-700">₦{(v.expected - v.collected).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Recent payments</h2>
        <ul className="mt-2 divide-y divide-slate-100 text-sm">
          {(recentPayments ?? []).map((p) => (
            <li key={p.id} className="flex items-center justify-between py-1.5">
              <span className="text-slate-700">
                {p.guardians?.full_name} · {new Date(p.paid_at).toLocaleDateString()} · {p.reference}
              </span>
              <span className="text-slate-900">₦{Number(p.amount).toLocaleString()}</span>
            </li>
          ))}
          {(recentPayments ?? []).length === 0 && <li className="py-2 text-slate-500">No payments yet.</li>}
        </ul>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  );
}
