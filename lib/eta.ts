const EARTH_RADIUS_KM = 6371;
const ASSUMED_AVERAGE_SPEED_KMH = 25;

function toRadians(deg: number) {
  return (deg * Math.PI) / 180;
}

/** Straight-line (Haversine) distance in kilometers. Not real routing distance. */
export function haversineDistanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Rough ETA in minutes, assuming a constant average speed. This is a labeled
 * estimate (straight-line distance, no traffic/routing), not a real ETA. */
export function estimateEtaMinutes(from: { lat: number; lng: number }, to: { lat: number; lng: number }) {
  const distanceKm = haversineDistanceKm(from, to);
  const hours = distanceKm / ASSUMED_AVERAGE_SPEED_KMH;
  return Math.max(1, Math.round(hours * 60));
}
