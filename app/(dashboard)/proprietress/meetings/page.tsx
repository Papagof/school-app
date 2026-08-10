import { createClient } from "@/lib/supabase/server";
import { MeetingForm } from "@/components/meetings/MeetingForm";
import { MeetingList } from "@/components/meetings/MeetingList";

export default async function ProprietressMeetingsPage() {
  const supabase = await createClient();
  const [{ data: classes }, { data: meetings }] = await Promise.all([
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
    supabase.from("meetings").select("id, title, starts_at, audience_scope, venue_or_link").order("starts_at", { ascending: false }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">PTA & Meetings</h1>
      <MeetingForm classes={classes ?? []} />
      <MeetingList meetings={meetings ?? []} basePath="/proprietress/meetings" />
    </div>
  );
}
