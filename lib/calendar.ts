import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export type CalendarEntry = {
  id: string;
  title: string;
  description: string | null;
  venue: string | null;
  startAt: string;
  endAt: string | null;
  source: "event" | "term";
  scope: "school_wide" | "class";
  editable: boolean;
  classLabel?: string;
};

export function getMonthRange(monthParam?: string) {
  const now = monthParam ? new Date(monthParam + "-01T00:00:00") : new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const from = new Date(year, month, 1);
  const to = new Date(year, month + 1, 0, 23, 59, 59);
  const prev = new Date(year, month - 1, 1);
  const next = new Date(year, month + 1, 1);
  const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return {
    from: from.toISOString(),
    to: to.toISOString(),
    monthLabel: from.toLocaleDateString(undefined, { month: "long", year: "numeric" }),
    prevMonth: fmt(prev),
    nextMonth: fmt(next),
  };
}

export async function getCalendarEntries(
  supabase: SupabaseClient<Database>,
  range: { from: string; to: string }
): Promise<CalendarEntry[]> {
  const [{ data: events }, { data: terms }] = await Promise.all([
    supabase
      .from("calendar_events")
      .select("id, title, description, venue, start_at, end_at, scope, classes(name, arm)")
      .gte("start_at", range.from)
      .lte("start_at", range.to)
      .order("start_at"),
    supabase
      .from("terms")
      .select("id, name, start_date, end_date, next_term_begins, academic_sessions(name)")
      .lte("start_date", range.to)
      .gte("end_date", range.from),
  ]);

  const eventEntries: CalendarEntry[] = (events ?? []).map((e) => ({
    id: e.id,
    title: e.title,
    description: e.description,
    venue: e.venue,
    startAt: e.start_at,
    endAt: e.end_at,
    source: "event",
    scope: e.scope,
    editable: true,
    classLabel: e.classes ? `${e.classes.name}${e.classes.arm ? " " + e.classes.arm : ""}` : undefined,
  }));

  const termEntries: CalendarEntry[] = [];
  for (const t of terms ?? []) {
    termEntries.push({
      id: `${t.id}-start`,
      title: `${t.name} begins`,
      description: t.academic_sessions?.name ?? null,
      venue: null,
      startAt: t.start_date,
      endAt: null,
      source: "term",
      scope: "school_wide",
      editable: false,
    });
    termEntries.push({
      id: `${t.id}-end`,
      title: `${t.name} ends`,
      description: t.academic_sessions?.name ?? null,
      venue: null,
      startAt: t.end_date,
      endAt: null,
      source: "term",
      scope: "school_wide",
      editable: false,
    });
    if (t.next_term_begins) {
      termEntries.push({
        id: `${t.id}-next`,
        title: "Next term begins",
        description: t.name,
        venue: null,
        startAt: t.next_term_begins,
        endAt: null,
        source: "term",
        scope: "school_wide",
        editable: false,
      });
    }
  }

  return [...eventEntries, ...termEntries].sort((a, b) => a.startAt.localeCompare(b.startAt));
}
