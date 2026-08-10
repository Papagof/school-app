import { createClient } from "@/lib/supabase/server";
import { ScoreEntryGrid } from "@/components/scores/ScoreEntryGrid";

export default async function ScoreEntryPage({
  params,
}: {
  params: Promise<{ classSubjectId: string }>;
}) {
  const { classSubjectId } = await params;
  const supabase = await createClient();

  const { data: classSubject } = await supabase
    .from("class_subjects")
    .select("id, class_id, subjects(name), classes(name, arm)")
    .eq("id", classSubjectId)
    .single();

  if (!classSubject) {
    return <p className="text-sm text-slate-500">Not found.</p>;
  }

  const { data: term } = await supabase.from("terms").select("id, name").eq("is_current", true).maybeSingle();

  if (!term) {
    return <p className="text-sm text-slate-500">No current term is set. Ask the proprietress to set one.</p>;
  }

  const [{ data: pupils }, { data: components }, { data: existing }] = await Promise.all([
    supabase.from("pupils").select("id, first_name, last_name").eq("class_id", classSubject.class_id).eq("status", "active").order("last_name"),
    supabase.from("assessment_components").select("id, name, max_score").eq("term_id", term.id).order("sort_order"),
    supabase
      .from("scores")
      .select("pupil_id, assessment_component_id, score")
      .eq("class_subject_id", classSubjectId)
      .eq("term_id", term.id),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">
          {classSubject.subjects?.name} — {classSubject.classes?.name} {classSubject.classes?.arm ?? ""}
        </h1>
        <p className="text-sm text-slate-500">{term.name}</p>
      </div>
      <ScoreEntryGrid
        classSubjectId={classSubjectId}
        termId={term.id}
        pupils={pupils ?? []}
        components={components ?? []}
        existing={existing ?? []}
      />
    </div>
  );
}
