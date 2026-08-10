"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { recordTripEvent, updateTripPosition } from "@/app/actions/bus-trips";
import { SosButton } from "@/components/bus/SosButton";

type ManifestRow = { pupil_id: string; pupil_name: string; stop_id: string; stop_name: string; stop_sequence: number };
type EventRow = { pupil_id: string; event_type: "boarded" | "alighted" };

const POSITION_PERSIST_INTERVAL_MS = 45_000;

export function DriverManifest({ tripId, manifest, events }: { tripId: string; manifest: ManifestRow[]; events: EventRow[] }) {
  const [eventState, setEventState] = useState<EventRow[]>(events);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const lastPositionRef = useRef<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setLocationError("Geolocation is not available in this browser.");
      return;
    }

    const supabase = createClient();
    const channel = supabase.channel(`trip:${tripId}`, { config: { private: true } });
    channel.subscribe();

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        lastPositionRef.current = { lat, lng };
        setTracking(true);
        channel.send({
          type: "broadcast",
          event: "position",
          payload: { lat, lng, heading: position.coords.heading, speed: position.coords.speed, recordedAt: new Date().toISOString() },
        });
      },
      (err) => setLocationError(err.message),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );

    const persistInterval = setInterval(() => {
      if (lastPositionRef.current) {
        updateTripPosition(tripId, lastPositionRef.current.lat, lastPositionRef.current.lng).catch(() => {});
      }
    }, POSITION_PERSIST_INTERVAL_MS);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(persistInterval);
      supabase.removeChannel(channel);
    };
  }, [tripId]);

  async function handleMark(pupilId: string, eventType: "boarded" | "alighted") {
    const position = lastPositionRef.current;
    await recordTripEvent(tripId, pupilId, eventType, position?.lat, position?.lng);
    setEventState((prev) => [...prev.filter((e) => !(e.pupil_id === pupilId && e.event_type === eventType)), { pupil_id: pupilId, event_type: eventType }]);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-xs">
        <span className={tracking ? "text-green-700" : "text-slate-500"}>{tracking ? "Sharing live location" : "Waiting for location..."}</span>
        <SosButton tripId={tripId} />
      </div>
      {locationError && <p className="text-sm text-red-600">{locationError}</p>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Stop</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pupil</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Boarded</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Alighted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {manifest
              .sort((a, b) => a.stop_sequence - b.stop_sequence)
              .map((m) => {
                const boarded = eventState.some((e) => e.pupil_id === m.pupil_id && e.event_type === "boarded");
                const alighted = eventState.some((e) => e.pupil_id === m.pupil_id && e.event_type === "alighted");
                return (
                  <tr key={m.pupil_id}>
                    <td className="px-4 py-2 text-slate-700">{m.stop_name}</td>
                    <td className="px-4 py-2 text-slate-900">{m.pupil_name}</td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() => handleMark(m.pupil_id, "boarded")}
                        disabled={boarded}
                        className={`rounded-md px-3 py-1 text-xs font-medium ${
                          boarded ? "bg-green-100 text-green-800" : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {boarded ? "Boarded" : "Mark boarded"}
                      </button>
                    </td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() => handleMark(m.pupil_id, "alighted")}
                        disabled={alighted || !boarded}
                        className={`rounded-md px-3 py-1 text-xs font-medium disabled:opacity-40 ${
                          alighted ? "bg-green-100 text-green-800" : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {alighted ? "Alighted" : "Mark alighted"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            {manifest.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  No pupils assigned to this route.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
