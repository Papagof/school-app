import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PublishReportCardsButton } from "@/components/report-card/PublishReportCardsButton";
import { AffectiveRatingsGrid } from "@/components/scores/AffectiveRatingsGrid";

export default async function TeacherReportCardsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: myClasses } = await supabase.from("classes").select("id, name, arm").eq("class_teacher_id", user!.id);
  const classId = myClasses?.[0]?.id;

  const { data: term } = await supabase.from("terms").select("id, name").eq("is_current", true).maybeSingle();

  if (!classId) {
    return <p className="text-sm text-slate-500">You are not assigned as a class teacher.</p>;
  }
  if (!term) {
    return <p className="text-sm text-slate-500">No current term is set.</p>;
  }

  const [{ data: pupils }, { data: reportCards }, { data: traits }, { data: ratings }] = await Promise.all([
    supabase.from("pupils").select("id, first_name, last_name").eq("class_id", classId).eq("status", "active").order("last_name"),
    supabase.from("report_cards").select("pupil_id, average_score, overall_position, status").eq("term_id", term.id),
    supabase.from("affective_traits").select("id, name").order("sort_order"),
    supabase.from("pupil_affective_ratings").select("pupil_id, trait_id, rating").eq("term_id", term.id),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Report Cards</h1>
        <p className="text-sm text-slate-500">
          {myClasses![0].name} {myClasses![0].arm ?? ""} · {term.name}
        </p>
      </div>

      <PublishReportCardsButton termId={term.id} classId={classId} />

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-900">Affective & psychomotor ratings</h2>
        <AffectiveRatingsGrid termId={term.id} pupils={pupils ?? []} traits={traits ?? []} existing={ratings ?? []} />
      </section>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pupil</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Average</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Position</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(pupils ?? []).map((p) => {
              const rc = (reportCards ?? []).find((r) => r.pupil_id === p.id);
              return (
                <tr key={p.id}>
                  <td className="px-4 py-2 text-slate-900">
                    {p.last_name}, {p.first_name}
                  </td>
                  <td className="px-4 py-2 text-slate-700">{rc?.average_score?.toFixed(1) ?? "-"}</td>
                  <td className="px-4 py-2 text-slate-700">{rc?.overall_position ?? "-"}</td>
                  <td className="px-4 py-2 text-slate-700">{rc?.status ?? "not generated"}</td>
                  <td className="px-4 py-2">
                    <Link href={`/teacher/report-cards/${p.id}`} className="text-slate-900 underline">
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
