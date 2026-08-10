"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { startTrip, completeTrip } from "@/app/actions/bus-trips";
import type { Enums } from "@/types/database.types";

type Trip = { id: string; status: Enums<"trip_status"> } | null;

export function TripControls({ routeId, direction, trip }: { routeId: string; direction: Enums<"trip_direction">; trip: Trip }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleStart() {
    setSaving(true);
    try {
      await startTrip(routeId, direction);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleComplete() {
    if (!trip) return;
    setSaving(true);
    try {
      await completeTrip(trip.id);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-md border border-slate-100 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{direction}</p>
      <p className="mt-1 text-sm text-slate-700">Status: {trip?.status ?? "not started"}</p>
      <div className="mt-2 flex gap-2">
        {(!trip || trip.status === "scheduled" || trip.status === "completed") && (
          <button
            onClick={handleStart}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Start trip
          </button>
        )}
        {trip?.status === "in_progress" && (
          <button
            onClick={handleComplete}
            disabled={saving}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-50 disabled:opacity-50"
          >
            Complete trip
          </button>
        )}
      </div>
    </div>
  );
}
