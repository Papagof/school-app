import { createClient } from "@/lib/supabase/server";

export default async function ParentBusHistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: guardian } = await supabase.from("guardians").select("id").eq("profile_id", user!.id).maybeSingle();
  if (!guardian) {
    return <p className="text-sm text-slate-500">Your account is not linked to a pupil yet. Contact the school office.</p>;
  }

  const { data: links } = await supabase.from("pupil_guardians").select("pupils(id, first_name, last_name)").eq("guardian_id", guardian.id);
  const pupils = (links ?? []).map((l) => l.pupils).filter((p): p is NonNullable<typeof p> => !!p);

  const sections = [];
  for (const pupil of pupils) {
    const { data: events } = await supabase
      .from("trip_events")
      .select("event_type, occurred_at, bus_trips(trip_date, direction)")
      .eq("pupil_id", pupil.id)
      .order("occurred_at", { ascending: false })
      .limit(30);
    sections.push({ pupil, events: events ?? [] });
  }

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-slate-900">Bus Trip History</h1>

      {sections.map(({ pupil, events }) => (
        <div key={pupil.id}>
          <h2 className="mb-2 text-sm font-semibold text-slate-900">
            {pupil.first_name} {pupil.last_name}
          </h2>
          <div className="rounded-lg border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-100">
              {events.map((e, i) => (
                <li key={i} className="flex items-center justify-between px-4 py-2 text-sm">
                  <span className="text-slate-700">
                    {e.bus_trips?.trip_date} · {e.bus_trips?.direction}
                  </span>
                  <span className="capitalize text-slate-900">
                    {e.event_type} at {new Date(e.occurred_at).toLocaleTimeString()}
                  </span>
                </li>
              ))}
              {events.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">No trip history yet.</li>}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
