import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getReportCardData } from "@/lib/report-card";
import { ReportCardPdfDocument } from "@/components/report-card/ReportCardPdfDocument";

export const runtime = "nodejs";

export async function GET(_request: NextRequest, context: { params: Promise<{ reportCardId: string }> }) {
  const { reportCardId } = await context.params;
  const supabase = await createClient();

  // RLS on report_cards already scopes this to staff / the pupil's class teacher / the pupil's own guardian.
  const { data: reportCard } = await supabase
    .from("report_cards")
    .select("pupil_id, term_id")
    .eq("id", reportCardId)
    .maybeSingle();

  if (!reportCard) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const data = await getReportCardData(supabase, reportCard.pupil_id, reportCard.term_id);
  if (!data) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }

  const buffer = await renderToBuffer(<ReportCardPdfDocument data={data} schoolName="School App" />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="report-card-${data.pupil.pupilIdCode}-${data.term.name.replace(/\s+/g, "-")}.pdf"`,
    },
  });
}
