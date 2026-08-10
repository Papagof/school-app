"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { assignPupilToRoute, unassignPupil } from "@/app/actions/bus-routes";

type Pupil = { id: string; first_name: string; last_name: string };
type Route = { id: string; name: string };
type Stop = { id: string; route_id: string; name: string };
type Assignment = { pupil_id: string; route_id: string; stop_id: string };

export function PupilAssignmentForm({
  pupils,
  routes,
  stops,
  assignments,
}: {
  pupils: Pupil[];
  routes: Route[];
  stops: Stop[];
  assignments: Assignment[];
}) {
  const router = useRouter();
  const [pupilId, setPupilId] = useState(pupils[0]?.id ?? "");
  const [routeId, setRouteId] = useState(routes[0]?.id ?? "");
  const [stopId, setStopId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopsForRoute = useMemo(() => stops.filter((s) => s.route_id === routeId), [stops, routeId]);

  async function handleAssign() {
    setError(null);
    if (!pupilId || !routeId || !stopId) {
      setError("Select a pupil, route, and stop.");
      return;
    }
    setSaving(true);
    try {
      await assignPupilToRoute(pupilId, routeId, stopId);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUnassign(id: string) {
    await unassignPupil(id);
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Assign pupils to routes</h2>
      <p className="mt-1 text-xs text-slate-500">Only pupils opted into the bus fee item can be assigned.</p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <select value={pupilId} onChange={(e) => setPupilId(e.target.value)} className="rounded-md border border-slate-300 px-2 py-2 text-sm">
          {pupils.map((p) => (
            <option key={p.id} value={p.id}>
              {p.last_name}, {p.first_name}
            </option>
          ))}
        </select>
        <select value={routeId} onChange={(e) => { setRouteId(e.target.value); setStopId(""); }} className="rounded-md border border-slate-300 px-2 py-2 text-sm">
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <select value={stopId} onChange={(e) => setStopId(e.target.value)} className="rounded-md border border-slate-300 px-2 py-2 text-sm">
          <option value="">Select stop</option>
          {stopsForRoute.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        <button onClick={handleAssign} disabled={saving} className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
          Assign
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <ul className="mt-4 space-y-1 text-sm">
        {assignments.map((a) => {
          const pupil = pupils.find((p) => p.id === a.pupil_id);
          const route = routes.find((r) => r.id === a.route_id);
          const stop = stops.find((s) => s.id === a.stop_id);
          return (
            <li key={a.pupil_id} className="flex items-center justify-between">
              <span className="text-slate-700">
                {pupil?.last_name}, {pupil?.first_name} — {route?.name} ({stop?.name})
              </span>
              <button onClick={() => handleUnassign(a.pupil_id)} className="text-xs text-red-600 hover:underline">
                Remove
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
