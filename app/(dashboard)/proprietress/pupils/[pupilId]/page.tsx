import { createClient } from "@/lib/supabase/server";
import { PupilEditPanel, AddGuardianPanel } from "@/components/pupils/PupilEditPanel";

export default async function PupilDetailPage({
  params,
}: {
  params: Promise<{ pupilId: string }>;
}) {
  const { pupilId } = await params;
  const supabase = await createClient();

  const [{ data: pupil }, { data: classes }, { data: guardians }, { data: bills }] = await Promise.all([
    supabase
      .from("pupils")
      .select("id, pupil_id_code, first_name, last_name, middle_name, date_of_birth, gender, admission_number, admission_date, home_address, status, class_id, classes(id, name, arm)")
      .eq("id", pupilId)
      .single(),
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
    supabase
      .from("pupil_guardians")
      .select("relationship, is_primary_contact, guardians(id, full_name, phone, email, profile_id)")
      .eq("pupil_id", pupilId),
    supabase
      .from("fee_bills")
      .select("id, total_amount, amount_paid, status, terms(name)")
      .eq("pupil_id", pupilId)
      .order("generated_at", { ascending: false }),
  ]);

  if (!pupil) {
    return <p className="text-sm text-slate-500">Pupil not found.</p>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          {pupil.first_name} {pupil.middle_name ? pupil.middle_name + " " : ""}
          {pupil.last_name}
        </h1>
        <p className="text-sm text-slate-500">
          {pupil.pupil_id_code} · Admission {pupil.admission_number}
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Bio data</h2>
        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <Info label="Date of birth" value={pupil.date_of_birth ?? "-"} />
          <Info label="Gender" value={pupil.gender ?? "-"} />
          <Info label="Home address" value={pupil.home_address ?? "-"} />
          <Info label="Admission date" value={pupil.admission_date} />
        </dl>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Class & status</h2>
        <div className="mt-3">
          <PupilEditPanel pupilId={pupil.id} currentClassId={pupil.class_id} currentStatus={pupil.status} classes={classes ?? []} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Parents / Guardians</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(guardians ?? []).map((g, i) => (
            <li key={i} className="flex items-center justify-between rounded-md border border-slate-100 px-3 py-2">
              <div>
                <p className="font-medium text-slate-900">{g.guardians?.full_name}</p>
                <p className="text-slate-500">
                  {g.relationship} {g.guardians?.phone ? `· ${g.guardians.phone}` : ""}{" "}
                  {g.guardians?.email ? `· ${g.guardians.email}` : ""}
                </p>
              </div>
              {g.guardians?.profile_id ? (
                <span className="text-xs text-green-700">Portal access</span>
              ) : (
                <span className="text-xs text-slate-400">No portal access</span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <AddGuardianPanel pupilId={pupil.id} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Fee bills</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(bills ?? []).map((b) => (
            <li key={b.id} className="flex items-center justify-between">
              <span className="text-slate-700">{b.terms?.name}</span>
              <span className="text-slate-900">
                ₦{Number(b.amount_paid).toLocaleString()} / ₦{Number(b.total_amount).toLocaleString()} ({b.status})
              </span>
            </li>
          ))}
          {(bills ?? []).length === 0 && <p className="text-slate-500">No fee bills generated yet.</p>}
        </ul>
      </section>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-slate-900">{value}</dd>
    </div>
  );
}
