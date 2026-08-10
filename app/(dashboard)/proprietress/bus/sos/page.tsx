import { createClient } from "@/lib/supabase/server";
import { SosAlertsPanel } from "@/components/bus/SosAlertsPanel";

export default async function ProprietressBusSosPage() {
  const supabase = await createClient();
  const { data: alerts } = await supabase
    .from("sos_alerts")
    .select("id, message, raised_at, resolved, profiles!sos_alerts_raised_by_fkey(full_name), bus_trips(direction, bus_routes(name))")
    .order("raised_at", { ascending: false });

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Bus SOS Alerts</h1>
      <SosAlertsPanel alerts={alerts ?? []} />
    </div>
  );
}
