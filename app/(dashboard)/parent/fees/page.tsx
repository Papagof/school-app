import { createClient } from "@/lib/supabase/server";
import { FamilyFeeSummary } from "@/components/fees/FamilyFeeSummary";

export default async function ParentFeesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: guardian } = await supabase.from("guardians").select("id").eq("profile_id", user!.id).maybeSingle();
  if (!guardian) {
    return <p className="text-sm text-slate-500">Your account is not linked to a pupil yet. Contact the school office.</p>;
  }

  const { data: term } = await supabase.from("terms").select("id, name").eq("is_current", true).maybeSingle();

  const { data: links } = await supabase
    .from("pupil_guardians")
    .select("pupils(id, first_name, last_name)")
    .eq("guardian_id", guardian.id);
  const pupils = (links ?? []).map((l) => l.pupils).filter((p): p is NonNullable<typeof p> => !!p);

  const children = [];
  if (term) {
    for (const p of pupils) {
      const { data: bill } = await supabase
        .from("fee_bills")
        .select("id")
        .eq("pupil_id", p.id)
        .eq("term_id", term.id)
        .maybeSingle();
      if (!bill) continue;
      const { data: lines } = await supabase
        .from("fee_bill_lines")
        .select("id, amount, amount_paid, is_opted_in, fee_items(name, is_mandatory)")
        .eq("fee_bill_id", bill.id);

      children.push({
        pupilId: p.id,
        pupilName: `${p.first_name} ${p.last_name}`,
        termName: term.name,
        lines: (lines ?? []).map((l) => ({
          id: l.id,
          itemName: l.fee_items?.name ?? "",
          isMandatory: l.fee_items?.is_mandatory ?? true,
          amount: Number(l.amount),
          amountPaid: Number(l.amount_paid),
          isOptedIn: l.is_opted_in,
          status: "",
        })),
      });
    }
  }

  const { data: payments } = await supabase
    .from("payments")
    .select("id, amount, method, reference, paid_at")
    .eq("guardian_id", guardian.id)
    .order("paid_at", { ascending: false })
    .limit(20);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Fees</h1>

      {children.length > 0 ? (
        <FamilyFeeSummary guardianId={guardian.id} children={children} />
      ) : (
        <p className="text-sm text-slate-500">No fee bill has been generated for this term yet.</p>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Payment history</h2>
        <ul className="mt-2 divide-y divide-slate-100 text-sm">
          {(payments ?? []).map((p) => (
            <li key={p.id} className="flex items-center justify-between py-1.5">
              <span className="text-slate-700">
                {new Date(p.paid_at).toLocaleDateString()} · {p.reference}
              </span>
              <span className="text-slate-900">₦{Number(p.amount).toLocaleString()}</span>
            </li>
          ))}
          {(payments ?? []).length === 0 && <li className="py-2 text-slate-500">No payments yet.</li>}
        </ul>
      </div>
    </div>
  );
}
