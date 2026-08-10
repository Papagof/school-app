"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clockIn, clockOut } from "@/app/actions/staff-attendance";

type TodayRecord = { clock_in: string | null; clock_out: string | null } | null;

export function ClockInOutCard({ today }: { today: TodayRecord }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClockIn() {
    setSaving(true);
    setError(null);
    try {
      let lat: number | undefined;
      let lng: number | undefined;
      if ("geolocation" in navigator) {
        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
          );
          lat = position.coords.latitude;
          lng = position.coords.longitude;
        } catch {
          // Location optional -- clock in without it if denied/unavailable.
        }
      }
      await clockIn(lat, lng);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleClockOut() {
    setSaving(true);
    setError(null);
    try {
      await clockOut();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Today</h2>
      <p className="mt-1 text-sm text-slate-600">
        Clock in: {today?.clock_in ? new Date(today.clock_in).toLocaleTimeString() : "—"} · Clock out:{" "}
        {today?.clock_out ? new Date(today.clock_out).toLocaleTimeString() : "—"}
      </p>
      <div className="mt-3 flex gap-2">
        <button
          onClick={handleClockIn}
          disabled={saving || !!today?.clock_in}
          className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Clock in
        </button>
        <button
          onClick={handleClockOut}
          disabled={saving || !today?.clock_in || !!today?.clock_out}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-50"
        >
          Clock out
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
