import { createClient } from "@/lib/supabase/server";
import { getReportCardData } from "@/lib/report-card";
import { ReportCardView } from "@/components/report-card/ReportCardView";
import { ReportCardCommentForm } from "@/components/report-card/ReportCardCommentForm";

export default async function TeacherReportCardDetailPage({
  params,
}: {
  params: Promise<{ pupilId: string }>;
}) {
  const { pupilId } = await params;
  const supabase = await createClient();

  const { data: term } = await supabase.from("terms").select("id").eq("is_current", true).maybeSingle();
  if (!term) {
    return <p className="text-sm text-slate-500">No current term is set.</p>;
  }

  const data = await getReportCardData(supabase, pupilId, term.id);
  if (!data) {
    return <p className="text-sm text-slate-500">Not found.</p>;
  }

  if (!data.reportCard) {
    return <p className="text-sm text-slate-500">Report card not published yet for this term.</p>;
  }

  return (
    <div className="space-y-6">
      <ReportCardView data={data} pdfHref={`/api/report-cards/${data.reportCard.id}/pdf`} />
      <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
        <ReportCardCommentForm
          reportCardId={data.reportCard.id}
          initialComment={data.reportCard.classTeacherComment}
          label="Class teacher"
          editable
        />
        <ReportCardCommentForm
          reportCardId={data.reportCard.id}
          initialComment={data.reportCard.proprietressComment}
          label="Proprietress"
          editable={false}
        />
      </div>
    </div>
  );
}
