import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TripControls } from "@/components/bus/TripControls";

export default async function DriverHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: buses } = await supabase
    .from("buses")
    .select("id, vehicle_identifier")
    .or(`driver_profile_id.eq.${user!.id},attendant_profile_id.eq.${user!.id}`);

  const busIds = (buses ?? []).map((b) => b.id);
  const { data: routes } = busIds.length > 0 ? await supabase.from("bus_routes").select("id, name, bus_id").in("bus_id", busIds) : { data: [] };

  const today = new Date().toISOString().slice(0, 10);
  const routeIds = (routes ?? []).map((r) => r.id);
  const { data: trips } =
    routeIds.length > 0
      ? await supabase.from("bus_trips").select("id, route_id, direction, status").in("route_id", routeIds).eq("trip_date", today)
      : { data: [] };

  if (!buses || buses.length === 0) {
    return <p className="text-sm text-slate-500">You are not assigned to a bus yet.</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">My Route</h1>

      {(routes ?? []).map((route) => {
        const bus = buses.find((b) => b.id === route.bus_id);
        const morningTrip = (trips ?? []).find((t) => t.route_id === route.id && t.direction === "morning");
        const afternoonTrip = (trips ?? []).find((t) => t.route_id === route.id && t.direction === "afternoon");
        return (
          <div key={route.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm font-medium text-slate-900">
              {route.name} — {bus?.vehicle_identifier}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-4">
              <TripControls routeId={route.id} direction="morning" trip={morningTrip ?? null} />
              <TripControls routeId={route.id} direction="afternoon" trip={afternoonTrip ?? null} />
            </div>
          </div>
        );
      })}

      <Link href="/driver/manifest" className="inline-block rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">
        Open route manifest
      </Link>
    </div>
  );
}
