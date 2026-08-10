import { createClient } from "@/lib/supabase/server";
import { getCalendarEntries, getMonthRange } from "@/lib/calendar";
import { CalendarAgenda } from "@/components/calendar/CalendarAgenda";
import { EventForm } from "@/components/calendar/EventForm";

export default async function TeacherCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { month } = await searchParams;
  const range = getMonthRange(month);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [entries, { data: profile }, { data: myClasses }] = await Promise.all([
    getCalendarEntries(supabase, range),
    supabase.from("profiles").select("role").eq("id", user!.id).single(),
    supabase.from("classes").select("id, name, arm").eq("class_teacher_id", user!.id),
  ]);

  const canCreate = profile?.role === "class_teacher" && (myClasses ?? []).length > 0;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">School Calendar</h1>
      {canCreate && <EventForm classes={myClasses ?? []} allowSchoolWide={false} />}
      <CalendarAgenda
        entries={entries}
        basePath="/teacher/calendar"
        monthLabel={range.monthLabel}
        prevMonthHref={`/teacher/calendar?month=${range.prevMonth}`}
        nextMonthHref={`/teacher/calendar?month=${range.nextMonth}`}
        canManage={canCreate}
      />
    </div>
  );
}
