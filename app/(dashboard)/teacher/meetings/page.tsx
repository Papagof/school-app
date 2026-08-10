import { createClient } from "@/lib/supabase/server";
import { MeetingList } from "@/components/meetings/MeetingList";

export default async function TeacherMeetingsPage() {
  const supabase = await createClient();
  const { data: meetings } = await supabase
    .from("meetings")
    .select("id, title, starts_at, audience_scope, venue_or_link")
    .order("starts_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">PTA & Meetings</h1>
      <MeetingList meetings={meetings ?? []} basePath="/teacher/meetings" />
    </div>
  );
}
