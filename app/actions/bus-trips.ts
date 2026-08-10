"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function revalidateBusPaths() {
  for (const path of ["/driver", "/driver/manifest", "/parent/bus", "/parent/bus/history", "/proprietress/bus/sos", "/admin/bus/sos"]) {
    revalidatePath(path);
  }
}

export async function startTrip(routeId: string, direction: Enums<"trip_direction">) {
  const supabase = await createClient();
  const { data: trip, error } = await supabase
    .from("bus_trips")
    .upsert(
      { route_id: routeId, trip_date: today(), direction, status: "in_progress", started_at: new Date().toISOString() },
      { onConflict: "route_id,trip_date,direction" }
    )
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  revalidateBusPaths();
  return trip.id;
}

export async function completeTrip(tripId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bus_trips")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", tripId);
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function updateTripPosition(tripId: string, lat: number, lng: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("bus_trips")
    .update({ last_lat: lat, last_lng: lng, last_position_at: new Date().toISOString() })
    .eq("id", tripId);
  if (error) throw new Error(error.message);
}

export async function recordTripEvent(tripId: string, pupilId: string, eventType: Enums<"trip_event_type">, lat?: number, lng?: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("trip_events").upsert(
    {
      trip_id: tripId,
      pupil_id: pupilId,
      event_type: eventType,
      lat: lat ?? null,
      lng: lng ?? null,
      marked_by: user.id,
    },
    { onConflict: "trip_id,pupil_id,event_type" }
  );
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function raiseSosAlert(tripId: string, message?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated.");

  const { error } = await supabase.from("sos_alerts").insert({ trip_id: tripId, raised_by: user.id, message: message || null });
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function resolveSosAlert(alertId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("sos_alerts")
    .update({ resolved: true, resolved_by: user?.id, resolved_at: new Date().toISOString() })
    .eq("id", alertId);
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}
