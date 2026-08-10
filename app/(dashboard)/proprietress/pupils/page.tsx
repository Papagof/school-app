import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function PupilsPage() {
  const supabase = await createClient();
  const { data: pupils } = await supabase
    .from("pupils")
    .select("id, pupil_id_code, first_name, last_name, admission_number, status, classes(name, arm)")
    .order("last_name");

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">Pupils</h1>
        <Link
          href="/proprietress/pupils/new"
          className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Add Pupil
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <Th>Pupil ID</Th>
              <Th>Name</Th>
              <Th>Class</Th>
              <Th>Admission No.</Th>
              <Th>Status</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(pupils ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-4 py-2">
                  <Link href={`/proprietress/pupils/${p.id}`} className="text-slate-900 hover:underline">
                    {p.pupil_id_code}
                  </Link>
                </td>
                <td className="px-4 py-2 text-slate-700">
                  {p.last_name}, {p.first_name}
                </td>
                <td className="px-4 py-2 text-slate-700">
                  {p.classes ? `${p.classes.name}${p.classes.arm ? " " + p.classes.arm : ""}` : "-"}
                </td>
                <td className="px-4 py-2 text-slate-700">{p.admission_number}</td>
                <td className="px-4 py-2">
                  <StatusBadge status={p.status} />
                </td>
              </tr>
            ))}
            {(pupils ?? []).length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                  No pupils yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </th>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    active: "bg-green-100 text-green-800",
    graduated: "bg-blue-100 text-blue-800",
    withdrawn: "bg-red-100 text-red-800",
    transferred: "bg-amber-100 text-amber-800",
  };
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[status] ?? "bg-slate-100 text-slate-800"}`}>
      {status}
    </span>
  );
}
