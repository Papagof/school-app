"use client";

import { useRouter } from "next/navigation";
import { resolveSosAlert } from "@/app/actions/bus-trips";

type Alert = {
  id: string;
  message: string | null;
  raised_at: string;
  resolved: boolean;
  profiles: { full_name: string } | null;
  bus_trips: { direction: string; bus_routes: { name: string } | null } | null;
};

export function SosAlertsPanel({ alerts }: { alerts: Alert[] }) {
  const router = useRouter();

  async function handleResolve(id: string) {
    await resolveSosAlert(id);
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-red-200 bg-white">
      <ul className="divide-y divide-slate-100">
        {alerts.map((a) => (
          <li key={a.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-900">
                {a.bus_trips?.bus_routes?.name} ({a.bus_trips?.direction}) — {a.profiles?.full_name}
              </p>
              <p className="text-xs text-slate-500">
                {new Date(a.raised_at).toLocaleString()} {a.message ? `· ${a.message}` : ""}
              </p>
            </div>
            {!a.resolved && (
              <button onClick={() => handleResolve(a.id)} className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800">
                Mark resolved
              </button>
            )}
          </li>
        ))}
        {alerts.length === 0 && <li className="px-4 py-6 text-center text-sm text-slate-500">No SOS alerts.</li>}
      </ul>
    </div>
  );
}
