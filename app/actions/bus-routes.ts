"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function revalidateBusPaths() {
  for (const path of ["/proprietress/bus/routes", "/admin/bus/routes", "/driver", "/driver/manifest", "/parent/bus"]) {
    revalidatePath(path);
  }
}

export async function upsertBus(input: { id?: string; vehicleIdentifier: string; driverProfileId?: string; attendantProfileId?: string }) {
  const supabase = await createClient();
  const { error } = await supabase.from("buses").upsert({
    id: input.id,
    vehicle_identifier: input.vehicleIdentifier,
    driver_profile_id: input.driverProfileId || null,
    attendant_profile_id: input.attendantProfileId || null,
  });
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function upsertRoute(input: { id?: string; busId: string; name: string }) {
  const supabase = await createClient();
  const { error } = await supabase.from("bus_routes").upsert({ id: input.id, bus_id: input.busId, name: input.name });
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function upsertStop(input: { id?: string; routeId: string; name: string; sequenceOrder: number; lat: number; lng: number }) {
  const supabase = await createClient();
  const { error } = await supabase.from("bus_route_stops").upsert({
    id: input.id,
    route_id: input.routeId,
    name: input.name,
    sequence_order: input.sequenceOrder,
    lat: input.lat,
    lng: input.lng,
  });
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function assignPupilToRoute(pupilId: string, routeId: string, stopId: string) {
  const supabase = await createClient();

  const { data: bill } = await supabase
    .from("fee_bills")
    .select("id")
    .eq("pupil_id", pupilId)
    .order("generated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!bill) {
    throw new Error("This pupil has no fee bill yet -- generate one and opt them into the bus fee item first.");
  }

  const { data: busLine } = await supabase
    .from("fee_bill_lines")
    .select("id, is_opted_in, fee_items(is_bus_fee_item)")
    .eq("fee_bill_id", bill.id);

  const optedIntoBus = (busLine ?? []).some((l) => l.fee_items?.is_bus_fee_item && l.is_opted_in);
  if (!optedIntoBus) {
    throw new Error("This pupil is not opted into the bus fee item for their current bill.");
  }

  const { error } = await supabase
    .from("pupil_route_assignments")
    .upsert({ pupil_id: pupilId, route_id: routeId, stop_id: stopId }, { onConflict: "pupil_id" });
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}

export async function unassignPupil(pupilId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("pupil_route_assignments").delete().eq("pupil_id", pupilId);
  if (error) throw new Error(error.message);
  revalidateBusPaths();
}
