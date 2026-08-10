"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertBus, upsertRoute, upsertStop } from "@/app/actions/bus-routes";

type DriverOption = { id: string; full_name: string };
type Bus = { id: string; vehicle_identifier: string; driver_profile_id: string | null; attendant_profile_id: string | null };
type Route = { id: string; bus_id: string; name: string };
type Stop = { id: string; route_id: string; name: string; sequence_order: number; lat: number; lng: number };

export function RouteManager({ buses, routes, stops, drivers }: { buses: Bus[]; routes: Route[]; stops: Stop[]; drivers: DriverOption[] }) {
  const router = useRouter();
  const [vehicleIdentifier, setVehicleIdentifier] = useState("");
  const [driverId, setDriverId] = useState("");
  const [attendantId, setAttendantId] = useState("");
  const [selectedBusId, setSelectedBusId] = useState(buses[0]?.id ?? "");
  const [routeName, setRouteName] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState(routes[0]?.id ?? "");
  const [stopName, setStopName] = useState("");
  const [stopSeq, setStopSeq] = useState(1);
  const [stopLat, setStopLat] = useState("");
  const [stopLng, setStopLng] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAddBus() {
    if (!vehicleIdentifier) return;
    setSaving(true);
    try {
      await upsertBus({ vehicleIdentifier, driverProfileId: driverId || undefined, attendantProfileId: attendantId || undefined });
      setVehicleIdentifier("");
      setDriverId("");
      setAttendantId("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleAddRoute() {
    if (!routeName || !selectedBusId) return;
    setSaving(true);
    try {
      await upsertRoute({ busId: selectedBusId, name: routeName });
      setRouteName("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleAddStop() {
    if (!stopName || !selectedRouteId || !stopLat || !stopLng) return;
    setSaving(true);
    try {
      await upsertStop({ routeId: selectedRouteId, name: stopName, sequenceOrder: stopSeq, lat: Number(stopLat), lng: Number(stopLng) });
      setStopName("");
      setStopLat("");
      setStopLng("");
      setStopSeq((n) => n + 1);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const routesForSelectedBus = routes.filter((r) => r.bus_id === selectedBusId);
  const stopsForSelectedRoute = stops.filter((s) => s.route_id === selectedRouteId).sort((a, b) => a.sequence_order - b.sequence_order);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Buses</h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <input value={vehicleIdentifier} onChange={(e) => setVehicleIdentifier(e.target.value)} placeholder="Plate number" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className="rounded-md border border-slate-300 px-2 py-2 text-sm">
            <option value="">No driver</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.full_name}
              </option>
            ))}
          </select>
          <select value={attendantId} onChange={(e) => setAttendantId(e.target.value)} className="rounded-md border border-slate-300 px-2 py-2 text-sm">
            <option value="">No attendant</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.full_name}
              </option>
            ))}
          </select>
          <button onClick={handleAddBus} disabled={saving} className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
            Add bus
          </button>
        </div>
        <ul className="mt-3 space-y-1 text-sm text-slate-700">
          {buses.map((b) => (
            <li key={b.id}>
              {b.vehicle_identifier} — driver: {drivers.find((d) => d.id === b.driver_profile_id)?.full_name ?? "none"}, attendant:{" "}
              {drivers.find((d) => d.id === b.attendant_profile_id)?.full_name ?? "none"}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Routes</h2>
        <select value={selectedBusId} onChange={(e) => setSelectedBusId(e.target.value)} className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
          {buses.map((b) => (
            <option key={b.id} value={b.id}>
              {b.vehicle_identifier}
            </option>
          ))}
        </select>
        <div className="mt-2 flex gap-2">
          <input value={routeName} onChange={(e) => setRouteName(e.target.value)} placeholder="Route name" className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <button onClick={handleAddRoute} disabled={saving} className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
            Add route
          </button>
        </div>
        <ul className="mt-3 space-y-1 text-sm text-slate-700">
          {routesForSelectedBus.map((r) => (
            <li key={r.id}>{r.name}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Stops</h2>
        <select value={selectedRouteId} onChange={(e) => setSelectedRouteId(e.target.value)} className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
          <option value="">Select a route</option>
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <div className="mt-2 grid grid-cols-4 gap-2">
          <input value={stopName} onChange={(e) => setStopName(e.target.value)} placeholder="Stop name" className="col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input type="number" value={stopSeq} onChange={(e) => setStopSeq(Number(e.target.value))} placeholder="Order" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input value={stopLat} onChange={(e) => setStopLat(e.target.value)} placeholder="Latitude" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <input value={stopLng} onChange={(e) => setStopLng(e.target.value)} placeholder="Longitude" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <button onClick={handleAddStop} disabled={saving} className="mt-2 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50">
          Add stop
        </button>
        <ul className="mt-3 space-y-1 text-sm text-slate-700">
          {stopsForSelectedRoute.map((s) => (
            <li key={s.id}>
              {s.sequence_order}. {s.name} ({s.lat}, {s.lng})
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
