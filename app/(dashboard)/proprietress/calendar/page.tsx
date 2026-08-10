import { createClient } from "@/lib/supabase/server";
import { getCalendarEntries, getMonthRange } from "@/lib/calendar";
import { CalendarAgenda } from "@/components/calendar/CalendarAgenda";
import { EventForm } from "@/components/calendar/EventForm";

export default async function ProprietressCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;
  const range = getMonthRange(month);
  const supabase = await createClient();

  const [entries, { data: classes }] = await Promise.all([
    getCalendarEntries(supabase, range),
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">School Calendar</h1>
      <EventForm classes={classes ?? []} allowSchoolWide />
      <CalendarAgenda
        entries={entries}
        basePath="/proprietress/calendar"
        monthLabel={range.monthLabel}
        prevMonthHref={`/proprietress/calendar?month=${range.prevMonth}`}
        nextMonthHref={`/proprietress/calendar?month=${range.nextMonth}`}
        canManage
      />
    </div>
  );
}
