import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export type ReportCardSubjectRow = {
  classSubjectId: string;
  subjectName: string;
  totalScore: number | null;
  gradeLetter: string | null;
  classAverage: number | null;
  positionInSubject: number | null;
  remark: string | null;
  breakdown: { componentName: string; score: number; maxScore: number }[];
};

export type ReportCardTrendPoint = { termId: string; termLabel: string; averageScore: number | null };

export type ReportCardData = {
  pupil: {
    id: string;
    fullName: string;
    admissionNumber: string;
    pupilIdCode: string;
    gender: string | null;
    className: string;
    photoUrl: string | null;
  };
  term: { id: string; name: string; nextTermBegins: string | null; sessionName: string };
  reportCard: {
    id: string;
    averageScore: number | null;
    overallPosition: number | null;
    classSize: number | null;
    timesSchoolOpened: number | null;
    timesPresent: number | null;
    timesAbsent: number | null;
    classTeacherComment: string | null;
    proprietressComment: string | null;
    status: string;
  } | null;
  subjects: ReportCardSubjectRow[];
  affectiveRatings: { traitName: string; rating: number }[];
  gradeScale: { gradeLetter: string; minScore: number; maxScore: number; remark: string | null }[];
  feeStatus: string | null;
  trend: ReportCardTrendPoint[];
};

export async function getReportCardData(
  supabase: SupabaseClient<Database>,
  pupilId: string,
  termId: string
): Promise<ReportCardData | null> {
  const { data: pupilRow } = await supabase
    .from("pupils")
    .select("id, first_name, last_name, middle_name, admission_number, pupil_id_code, gender, photo_url, class_id, classes(name, arm)")
    .eq("id", pupilId)
    .single();
  if (!pupilRow) return null;

  const { data: termRow } = await supabase
    .from("terms")
    .select("id, name, next_term_begins, session_id, academic_sessions(name)")
    .eq("id", termId)
    .single();
  if (!termRow) return null;

  const { data: reportCardRow } = await supabase
    .from("report_cards")
    .select(
      "id, average_score, overall_position, class_size, times_school_opened, times_present, times_absent, class_teacher_comment, proprietress_comment, status"
    )
    .eq("pupil_id", pupilId)
    .eq("term_id", termId)
    .maybeSingle();

  const { data: classSubjects } = await supabase
    .from("class_subjects")
    .select("id, subjects(name)")
    .eq("class_id", pupilRow.class_id ?? "")
    .eq("is_active", true);

  const { data: results } = await supabase
    .from("pupil_subject_term_results")
    .select("class_subject_id, total_score, grade_letter, class_average, position_in_subject, subject_teacher_remark")
    .eq("pupil_id", pupilId)
    .eq("term_id", termId);

  const { data: rawScores } = await supabase
    .from("scores")
    .select("class_subject_id, score, assessment_components(name, max_score, sort_order)")
    .eq("pupil_id", pupilId)
    .eq("term_id", termId);

  const subjects: ReportCardSubjectRow[] = (classSubjects ?? []).map((cs) => {
    const result = (results ?? []).find((r) => r.class_subject_id === cs.id);
    const breakdown = (rawScores ?? [])
      .filter((s) => s.class_subject_id === cs.id)
      .sort((a, b) => (a.assessment_components?.sort_order ?? 0) - (b.assessment_components?.sort_order ?? 0))
      .map((s) => ({
        componentName: s.assessment_components?.name ?? "",
        score: Number(s.score),
        maxScore: Number(s.assessment_components?.max_score ?? 0),
      }));
    return {
      classSubjectId: cs.id,
      subjectName: cs.subjects?.name ?? "",
      totalScore: result?.total_score ?? null,
      gradeLetter: result?.grade_letter ?? null,
      classAverage: result?.class_average ?? null,
      positionInSubject: result?.position_in_subject ?? null,
      remark: result?.subject_teacher_remark ?? null,
      breakdown,
    };
  });

  const { data: affective } = await supabase
    .from("pupil_affective_ratings")
    .select("rating, affective_traits(name, sort_order)")
    .eq("pupil_id", pupilId)
    .eq("term_id", termId);

  const affectiveRatings = (affective ?? [])
    .sort((a, b) => (a.affective_traits?.sort_order ?? 0) - (b.affective_traits?.sort_order ?? 0))
    .map((a) => ({ traitName: a.affective_traits?.name ?? "", rating: a.rating }));

  const { data: gradeScale } = await supabase
    .from("grade_scale")
    .select("grade_letter, min_score, max_score, remark")
    .eq("session_id", termRow.session_id)
    .order("min_score", { ascending: false });

  const { data: feeBill } = await supabase
    .from("fee_bills")
    .select("status")
    .eq("pupil_id", pupilId)
    .eq("term_id", termId)
    .maybeSingle();

  const { data: trendRows } = await supabase
    .from("report_cards")
    .select("average_score, terms(id, name, term_order, academic_sessions(start_date))")
    .eq("pupil_id", pupilId);

  const trend: ReportCardTrendPoint[] = (trendRows ?? [])
    .filter((r) => r.terms)
    .sort((a, b) => {
      const aDate = a.terms!.academic_sessions?.start_date ?? "";
      const bDate = b.terms!.academic_sessions?.start_date ?? "";
      if (aDate !== bDate) return aDate.localeCompare(bDate);
      return a.terms!.term_order - b.terms!.term_order;
    })
    .map((r) => ({
      termId: r.terms!.id,
      termLabel: r.terms!.name,
      averageScore: r.average_score,
    }))
    .slice(-5);

  return {
    pupil: {
      id: pupilRow.id,
      fullName: `${pupilRow.first_name} ${pupilRow.middle_name ? pupilRow.middle_name + " " : ""}${pupilRow.last_name}`,
      admissionNumber: pupilRow.admission_number,
      pupilIdCode: pupilRow.pupil_id_code,
      gender: pupilRow.gender,
      className: pupilRow.classes ? `${pupilRow.classes.name}${pupilRow.classes.arm ? " " + pupilRow.classes.arm : ""}` : "-",
      photoUrl: pupilRow.photo_url,
    },
    term: {
      id: termRow.id,
      name: termRow.name,
      nextTermBegins: termRow.next_term_begins,
      sessionName: termRow.academic_sessions?.name ?? "",
    },
    reportCard: reportCardRow
      ? {
          id: reportCardRow.id,
          averageScore: reportCardRow.average_score,
          overallPosition: reportCardRow.overall_position,
          classSize: reportCardRow.class_size,
          timesSchoolOpened: reportCardRow.times_school_opened,
          timesPresent: reportCardRow.times_present,
          timesAbsent: reportCardRow.times_absent,
          classTeacherComment: reportCardRow.class_teacher_comment,
          proprietressComment: reportCardRow.proprietress_comment,
          status: reportCardRow.status,
        }
      : null,
    subjects,
    affectiveRatings,
    gradeScale: (gradeScale ?? []).map((g) => ({
      gradeLetter: g.grade_letter,
      minScore: g.min_score,
      maxScore: g.max_score,
      remark: g.remark,
    })),
    feeStatus: feeBill?.status ?? null,
    trend,
  };
}
