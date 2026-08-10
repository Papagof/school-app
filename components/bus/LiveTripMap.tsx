"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { createClient } from "@/lib/supabase/client";
import { estimateEtaMinutes } from "@/lib/eta";

const busIcon = L.divIcon({
  className: "",
  html: '<div style="background:#0f172a;color:white;border-radius:9999px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 1px 4px rgba(0,0,0,0.4)">🚌</div>',
  iconSize: [28, 28],
  iconAnchor: [14, 14],
});

const stopIcon = (highlighted: boolean) =>
  L.divIcon({
    className: "",
    html: `<div style="background:${highlighted ? "#16a34a" : "#94a3b8"};width:14px;height:14px;border-radius:9999px;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });

type Stop = { id: string; name: string; lat: number; lng: number; sequenceOrder: number };

export default function LiveTripMap({
  tripId,
  stops,
  myStopId,
  lastKnownPosition,
}: {
  tripId: string;
  stops: Stop[];
  myStopId: string;
  lastKnownPosition: { lat: number; lng: number } | null;
}) {
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(lastKnownPosition);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase.channel(`trip:${tripId}`, { config: { private: true } });
    channel
      .on("broadcast", { event: "position" }, ({ payload }) => {
        setPosition({ lat: payload.lat, lng: payload.lng });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tripId]);

  const myStop = stops.find((s) => s.id === myStopId);
  const center = position ?? myStop ?? stops[0] ?? { lat: 6.5244, lng: 3.3792 };
  const eta = position && myStop ? estimateEtaMinutes(position, myStop) : null;

  return (
    <div className="space-y-2">
      <div className="h-80 w-full overflow-hidden rounded-lg border border-slate-200">
        <MapContainer center={[center.lat, center.lng]} zoom={13} style={{ height: "100%", width: "100%" }}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {stops.map((s) => (
            <Marker key={s.id} position={[s.lat, s.lng]} icon={stopIcon(s.id === myStopId)}>
              <Popup>{s.name}</Popup>
            </Marker>
          ))}
          {position && (
            <Marker position={[position.lat, position.lng]} icon={busIcon}>
              <Popup>Bus</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>
      {eta !== null ? (
        <p className="text-sm text-slate-700">Estimated arrival at your stop: ~{eta} min (straight-line estimate)</p>
      ) : (
        <p className="text-sm text-slate-500">Waiting for the bus to share its location...</p>
      )}
    </div>
  );
}
