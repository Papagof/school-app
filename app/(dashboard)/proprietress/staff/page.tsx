import { createClient } from "@/lib/supabase/server";
import { InviteStaffForm } from "@/components/staff/InviteStaffForm";
import { roleLabel, type UserRole } from "@/lib/rbac";

export default async function StaffPage() {
  const supabase = await createClient();
  const { data: staff } = await supabase
    .from("profiles")
    .select("id, full_name, email, phone, role, is_active")
    .in("role", ["class_teacher", "subject_teacher", "admin"])
    .order("full_name");

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Staff</h1>
      <InviteStaffForm />

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Name</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Role</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Email</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Phone</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(staff ?? []).map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-2 text-slate-900">{s.full_name}</td>
                <td className="px-4 py-2 text-slate-700">{roleLabel(s.role as UserRole)}</td>
                <td className="px-4 py-2 text-slate-700">{s.email}</td>
                <td className="px-4 py-2 text-slate-700">{s.phone ?? "-"}</td>
              </tr>
            ))}
            {(staff ?? []).length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  No staff yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
