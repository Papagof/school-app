import { createClient } from "@/lib/supabase/server";
import { SessionsAndTermsPanel, AssessmentComponentsPanel, GradeScalePanel } from "@/components/terms/TermsManager";

export default async function TermsPage() {
  const supabase = await createClient();
  const [{ data: sessions }, { data: terms }, { data: components }, { data: gradeScale }] = await Promise.all([
    supabase.from("academic_sessions").select("id, name, start_date, end_date, is_current").order("start_date", { ascending: false }),
    supabase.from("terms").select("id, session_id, name, term_order, is_current").order("term_order"),
    supabase.from("assessment_components").select("id, term_id, name, weight, max_score").order("sort_order"),
    supabase.from("grade_scale").select("id, session_id, grade_letter, min_score, max_score, remark"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Terms & Grading</h1>
      <SessionsAndTermsPanel sessions={sessions ?? []} terms={terms ?? []} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <AssessmentComponentsPanel terms={terms ?? []} components={components ?? []} />
        <GradeScalePanel sessions={sessions ?? []} gradeScale={gradeScale ?? []} />
      </div>
    </div>
  );
}
