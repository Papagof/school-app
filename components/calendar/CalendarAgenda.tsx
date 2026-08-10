import Link from "next/link";
import type { CalendarEntry } from "@/lib/calendar";
import { DeleteEventButton } from "@/components/calendar/DeleteEventButton";

export function CalendarAgenda({
  entries,
  basePath,
  monthLabel,
  prevMonthHref,
  nextMonthHref,
  canManage,
}: {
  entries: CalendarEntry[];
  basePath: string;
  monthLabel: string;
  prevMonthHref: string;
  nextMonthHref: string;
  canManage: boolean;
}) {
  const grouped = new Map<string, CalendarEntry[]>();
  for (const entry of entries) {
    const day = entry.startAt.slice(0, 10);
    grouped.set(day, [...(grouped.get(day) ?? []), entry]);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link href={prevMonthHref} className="text-sm text-slate-500 hover:text-slate-900">
          ← Prev
        </Link>
        <h2 className="text-sm font-semibold text-slate-900">{monthLabel}</h2>
        <Link href={nextMonthHref} className="text-sm text-slate-500 hover:text-slate-900">
          Next →
        </Link>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white">
        {Array.from(grouped.entries()).map(([day, dayEntries]) => (
          <div key={day} className="border-b border-slate-100 px-4 py-3 last:border-b-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {new Date(day + "T00:00:00").toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </p>
            <ul className="mt-1 space-y-1.5">
              {dayEntries.map((e) => (
                <li key={e.id} className="flex items-center justify-between text-sm">
                  <div>
                    <span className={e.source === "term" ? "text-slate-500 italic" : "font-medium text-slate-900"}>
                      {e.title}
                    </span>
                    {e.classLabel && <span className="ml-2 text-xs text-slate-400">({e.classLabel})</span>}
                    {e.venue && <span className="ml-2 text-xs text-slate-400">@ {e.venue}</span>}
                  </div>
                  {canManage && e.editable && <DeleteEventButton eventId={e.id} />}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {entries.length === 0 && <p className="px-4 py-6 text-center text-sm text-slate-500">No events this month.</p>}
      </div>
    </div>
  );
}
