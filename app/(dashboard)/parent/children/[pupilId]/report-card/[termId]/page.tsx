import { createClient } from "@/lib/supabase/server";
import { getReportCardData } from "@/lib/report-card";
import { ReportCardView } from "@/components/report-card/ReportCardView";

export default async function ParentReportCardPage({
  params,
}: {
  params: Promise<{ pupilId: string; termId: string }>;
}) {
  const { pupilId, termId } = await params;
  const supabase = await createClient();

  const data = await getReportCardData(supabase, pupilId, termId);
  if (!data) {
    return <p className="text-sm text-slate-500">Not found.</p>;
  }
  if (!data.reportCard) {
    return <p className="text-sm text-slate-500">This term's report card has not been published yet.</p>;
  }

  const trendIndex = data.trend.findIndex((t) => t.termId === termId);
  const previousTermId = trendIndex > 0 ? data.trend[trendIndex - 1].termId : null;
  const compareData = previousTermId ? await getReportCardData(supabase, pupilId, previousTermId) : null;

  return (
    <ReportCardView data={data} compareData={compareData} pdfHref={`/api/report-cards/${data.reportCard.id}/pdf`} />
  );
}
