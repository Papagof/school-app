import { createClient } from "@/lib/supabase/server";
import { DriverManifest } from "@/components/bus/DriverManifest";

export default async function DriverManifestPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: buses } = await supabase
    .from("buses")
    .select("id")
    .or(`driver_profile_id.eq.${user!.id},attendant_profile_id.eq.${user!.id}`);
  const busIds = (buses ?? []).map((b) => b.id);

  const { data: routes } = busIds.length > 0 ? await supabase.from("bus_routes").select("id, name").in("bus_id", busIds) : { data: [] };
  const routeIds = (routes ?? []).map((r) => r.id);

  const today = new Date().toISOString().slice(0, 10);
  const { data: trip } =
    routeIds.length > 0
      ? await supabase
          .from("bus_trips")
          .select("id, route_id, direction, status")
          .in("route_id", routeIds)
          .eq("trip_date", today)
          .eq("status", "in_progress")
          .limit(1)
          .maybeSingle()
      : { data: null };

  if (!trip) {
    return <p className="text-sm text-slate-500">No trip in progress. Start one from the My Route page.</p>;
  }

  const route = (routes ?? []).find((r) => r.id === trip.route_id);

  const [{ data: manifest }, { data: events }] = await Promise.all([
    supabase.rpc("fn_get_route_manifest", { p_route_id: trip.route_id }),
    supabase.from("trip_events").select("pupil_id, event_type").eq("trip_id", trip.id),
  ]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">{route?.name}</h1>
        <p className="text-sm text-slate-500">{trip.direction} trip</p>
      </div>
      <DriverManifest tripId={trip.id} manifest={manifest ?? []} events={events ?? []} />
    </div>
  );
}
