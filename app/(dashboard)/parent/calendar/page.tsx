import { createClient } from "@/lib/supabase/server";
import { getCalendarEntries, getMonthRange } from "@/lib/calendar";
import { CalendarAgenda } from "@/components/calendar/CalendarAgenda";

export default async function ParentCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;
  const range = getMonthRange(month);
  const supabase = await createClient();
  const entries = await getCalendarEntries(supabase, range);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">School Calendar</h1>
      <CalendarAgenda
        entries={entries}
        basePath="/parent/calendar"
        monthLabel={range.monthLabel}
        prevMonthHref={`/parent/calendar?month=${range.prevMonth}`}
        nextMonthHref={`/parent/calendar?month=${range.nextMonth}`}
        canManage={false}
      />
    </div>
  );
}
