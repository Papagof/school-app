import { createClient } from "@/lib/supabase/server";
import { RsvpButtons } from "@/components/meetings/RsvpButtons";
import { RsvpTally } from "@/components/meetings/RsvpTally";
import { MinutesEditor } from "@/components/meetings/MinutesEditor";
import { MeetingDocumentUpload } from "@/components/meetings/MeetingDocumentUpload";

export default async function AdminMeetingDetailPage({
  params,
}: {
  params: Promise<{ meetingId: string }>;
}) {
  const { meetingId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: meeting }, { data: rsvps }, { data: myRsvp }, { data: documents }] = await Promise.all([
    supabase.from("meetings").select("*, classes(name, arm)").eq("id", meetingId).single(),
    supabase.from("meeting_rsvps").select("response"),
    supabase.from("meeting_rsvps").select("response").eq("meeting_id", meetingId).eq("profile_id", user!.id).maybeSingle(),
    supabase.from("meeting_documents").select("id, file_name, storage_path").eq("meeting_id", meetingId),
  ]);

  if (!meeting) return <p className="text-sm text-slate-500">Not found.</p>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{meeting.title}</h1>
        <p className="text-sm text-slate-500">
          {new Date(meeting.starts_at).toLocaleString()} {meeting.venue_or_link ? `· ${meeting.venue_or_link}` : ""}
        </p>
        <p className="text-sm text-slate-500">
          Audience: {meeting.audience_scope}
          {meeting.classes ? ` (${meeting.classes.name} ${meeting.classes.arm ?? ""})` : ""}
        </p>
        {meeting.agenda && <p className="mt-2 text-sm text-slate-700">{meeting.agenda}</p>}
      </div>

      <RsvpButtons meetingId={meetingId} current={myRsvp?.response ?? null} />
      <RsvpTally rsvps={rsvps ?? []} />

      <MeetingDocumentUpload meetingId={meetingId} documents={documents ?? []} canUpload />

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="mb-2 text-sm font-semibold text-slate-900">Minutes</h2>
        <MinutesEditor meetingId={meetingId} initialSummary={meeting.minutes_summary} initialResolutions={meeting.resolutions} />
      </div>
    </div>
  );
}
