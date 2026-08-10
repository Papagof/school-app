"use client";

import dynamic from "next/dynamic";

// Leaflet touches `window` at module load time, which breaks server rendering.
const LiveTripMap = dynamic(() => import("./LiveTripMap"), {
  ssr: false,
  loading: () => <div className="flex h-80 w-full items-center justify-center rounded-lg border border-slate-200 text-sm text-slate-500">Loading map...</div>,
});

export default LiveTripMap;
