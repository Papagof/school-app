import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function ParentHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: guardian } = await supabase.from("guardians").select("id, full_name").eq("profile_id", user!.id).maybeSingle();

  if (!guardian) {
    return <p className="text-sm text-slate-500">Your account is not linked to a pupil yet. Contact the school office.</p>;
  }

  const { data: links } = await supabase
    .from("pupil_guardians")
    .select("pupils(id, first_name, last_name, pupil_id_code, classes(id, name, arm, class_teacher_id))")
    .eq("guardian_id", guardian.id);

  const pupils = (links ?? []).map((l) => l.pupils).filter((p): p is NonNullable<typeof p> => !!p);

  const { data: term } = await supabase.from("terms").select("id, name").eq("is_current", true).maybeSingle();

  const { data: proprietress } = await supabase.from("profiles").select("full_name, email, phone").eq("role", "proprietress").limit(1).maybeSingle();

  const teacherIds = pupils.map((p) => p.classes?.class_teacher_id).filter((id): id is string => !!id);
  const { data: teachers } =
    teacherIds.length > 0
      ? await supabase.from("profiles").select("id, full_name, email, phone").in("id", teacherIds)
      : { data: [] };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">My Children</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {pupils.map((p) => {
          const teacher = teachers?.find((t) => t.id === p.classes?.class_teacher_id);
          return (
            <div key={p.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-base font-medium text-slate-900">
                {p.first_name} {p.last_name}
              </p>
              <p className="text-sm text-slate-500">
                {p.pupil_id_code} · {p.classes ? `${p.classes.name} ${p.classes.arm ?? ""}` : "No class"}
              </p>
              {teacher && (
                <p className="mt-1 text-xs text-slate-500">
                  Class teacher: {teacher.full_name} {teacher.email ? `· ${teacher.email}` : ""}
                </p>
              )}
              <div className="mt-3 flex gap-3 text-sm">
                {term && (
                  <Link href={`/parent/children/${p.id}/report-card/${term.id}`} className="text-slate-900 underline">
                    Report card
                  </Link>
                )}
                <Link href={`/parent/children/${p.id}/attendance`} className="text-slate-900 underline">
                  Attendance
                </Link>
              </div>
            </div>
          );
        })}
        {pupils.length === 0 && <p className="text-sm text-slate-500">No children linked to your account yet.</p>}
      </div>

      {proprietress && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">School office</h2>
          <p className="mt-1 text-sm text-slate-700">{proprietress.full_name}</p>
          <p className="text-xs text-slate-500">
            {proprietress.email} {proprietress.phone ? `· ${proprietress.phone}` : ""}
          </p>
        </div>
      )}
    </div>
  );
}
