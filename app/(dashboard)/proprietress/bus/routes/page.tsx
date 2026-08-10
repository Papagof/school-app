import { createClient } from "@/lib/supabase/server";
import { RouteManager } from "@/components/bus/RouteManager";
import { PupilAssignmentForm } from "@/components/bus/PupilAssignmentForm";

export default async function ProprietressBusRoutesPage() {
  const supabase = await createClient();
  const [{ data: buses }, { data: routes }, { data: stops }, { data: drivers }, { data: pupils }, { data: assignments }] = await Promise.all([
    supabase.from("buses").select("id, vehicle_identifier, driver_profile_id, attendant_profile_id"),
    supabase.from("bus_routes").select("id, bus_id, name").eq("is_active", true),
    supabase.from("bus_route_stops").select("id, route_id, name, sequence_order, lat, lng"),
    supabase.from("profiles").select("id, full_name").eq("role", "bus_driver_attendant").order("full_name"),
    supabase.from("pupils").select("id, first_name, last_name").eq("status", "active").order("last_name"),
    supabase.from("pupil_route_assignments").select("pupil_id, route_id, stop_id"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Bus Routes</h1>
      <RouteManager
        buses={buses ?? []}
        routes={routes ?? []}
        stops={(stops ?? []).map((s) => ({ ...s, lat: Number(s.lat), lng: Number(s.lng) }))}
        drivers={drivers ?? []}
      />
      <PupilAssignmentForm pupils={pupils ?? []} routes={routes ?? []} stops={stops ?? []} assignments={assignments ?? []} />
    </div>
  );
}
