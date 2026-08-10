import { createClient } from "@/lib/supabase/server";
import LiveTripMap from "@/components/bus/LiveTripMapLoader";
import { TripStatusTimeline } from "@/components/bus/TripStatusTimeline";

export default async function ParentBusPage() {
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

  const today = new Date().toISOString().slice(0, 10);

  const sections = [];
  for (const pupil of pupils) {
    const { data: assignment } = await supabase
      .from("pupil_route_assignments")
      .select("route_id, stop_id, bus_routes(name), bus_route_stops(name)")
      .eq("pupil_id", pupil.id)
      .maybeSingle();
    if (!assignment) continue;

    const { data: stops } = await supabase
      .from("bus_route_stops")
      .select("id, name, lat, lng, sequence_order")
      .eq("route_id", assignment.route_id)
      .order("sequence_order");

    const { data: trips } = await supabase
      .from("bus_trips")
      .select("id, direction, status, last_lat, last_lng")
      .eq("route_id", assignment.route_id)
      .eq("trip_date", today);

    const activeTrip = (trips ?? []).find((t) => t.status === "in_progress") ?? (trips ?? [])[0] ?? null;

    let events: { event_type: "boarded" | "alighted"; occurred_at: string }[] = [];
    if (activeTrip) {
      const { data } = await supabase
        .from("trip_events")
        .select("event_type, occurred_at")
        .eq("trip_id", activeTrip.id)
        .eq("pupil_id", pupil.id);
      events = data ?? [];
    }

    sections.push({ pupil, assignment, stops: stops ?? [], activeTrip, events });
  }

  return (
    <div className="space-y-8">
      <h1 className="text-xl font-semibold text-slate-900">Bus Tracking</h1>

      {sections.map(({ pupil, assignment, stops, activeTrip, events }) => (
        <div key={pupil.id} className="space-y-3 rounded-lg border border-slate-200 bg-white p-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {pupil.first_name} {pupil.last_name}
            </h2>
            <p className="text-xs text-slate-500">
              {assignment.bus_routes?.name} · Stop: {assignment.bus_route_stops?.name}
            </p>
          </div>

          {activeTrip && activeTrip.status === "in_progress" ? (
            <LiveTripMap
              tripId={activeTrip.id}
              stops={stops.map((s) => ({ id: s.id, name: s.name, lat: Number(s.lat), lng: Number(s.lng), sequenceOrder: s.sequence_order }))}
              myStopId={assignment.stop_id}
              lastKnownPosition={activeTrip.last_lat && activeTrip.last_lng ? { lat: Number(activeTrip.last_lat), lng: Number(activeTrip.last_lng) } : null}
            />
          ) : (
            <p className="text-sm text-slate-500">No trip in progress right now.</p>
          )}

          <TripStatusTimeline trip={activeTrip} events={events} />
        </div>
      ))}

      {sections.length === 0 && <p className="text-sm text-slate-500">No children are assigned to a bus route yet.</p>}
    </div>
  );
}
