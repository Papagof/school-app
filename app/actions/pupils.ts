"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Enums } from "@/types/database.types";

export async function searchGuardians(query: string) {
  if (!query.trim()) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("guardians")
    .select("id, full_name, phone, email")
    .or(`full_name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
    .limit(10);
  if (error) throw new Error(error.message);
  return data;
}

export async function createPupil(input: {
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth?: string;
  gender?: Enums<"gender_type">;
  classId: string;
  admissionNumber: string;
  homeAddress?: string;
  guardianId?: string;
  newGuardian?: { fullName: string; phone?: string; email?: string; relationship: string };
}) {
  const supabase = await createClient();

  let guardianId = input.guardianId;
  if (!guardianId) {
    if (!input.newGuardian?.fullName) {
      throw new Error("Select an existing guardian or provide a new guardian's name.");
    }
    const { data, error } = await supabase
      .from("guardians")
      .insert({
        full_name: input.newGuardian.fullName,
        phone: input.newGuardian.phone || null,
        email: input.newGuardian.email || null,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    guardianId = data.id;
  }

  const { error } = await supabase.rpc("fn_create_pupil_with_guardian", {
    p_first_name: input.firstName,
    p_last_name: input.lastName,
    p_middle_name: input.middleName || null,
    p_date_of_birth: input.dateOfBirth || null,
    p_gender: input.gender ?? null,
    p_class_id: input.classId,
    p_admission_number: input.admissionNumber,
    p_home_address: input.homeAddress || null,
    p_guardian_id: guardianId,
    p_relationship: input.newGuardian?.relationship ?? "guardian",
    p_is_primary_contact: true,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/proprietress/pupils");
}

export async function updatePupil(
  pupilId: string,
  fields: Partial<{
    first_name: string;
    last_name: string;
    middle_name: string | null;
    date_of_birth: string | null;
    gender: Enums<"gender_type"> | null;
    class_id: string | null;
    home_address: string | null;
    status: Enums<"pupil_status">;
  }>
) {
  const supabase = await createClient();
  const { error } = await supabase.from("pupils").update(fields).eq("id", pupilId);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/pupils");
  revalidatePath(`/proprietress/pupils/${pupilId}`);
}

export async function linkGuardianProfile(guardianId: string, profileId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("guardians").update({ profile_id: profileId }).eq("id", guardianId);
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/pupils");
}

export async function addGuardianToPupil(
  pupilId: string,
  guardian: { guardianId?: string; newGuardian?: { fullName: string; phone?: string; email?: string }; relationship: string; isPrimary: boolean }
) {
  const supabase = await createClient();

  let guardianId = guardian.guardianId;
  if (!guardianId) {
    if (!guardian.newGuardian?.fullName) throw new Error("Guardian name is required.");
    const { data, error } = await supabase
      .from("guardians")
      .insert({
        full_name: guardian.newGuardian.fullName,
        phone: guardian.newGuardian.phone || null,
        email: guardian.newGuardian.email || null,
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    guardianId = data.id;
  }

  const { error } = await supabase.from("pupil_guardians").insert({
    pupil_id: pupilId,
    guardian_id: guardianId,
    relationship: guardian.relationship,
    is_primary_contact: guardian.isPrimary,
  });
  if (error) throw new Error(error.message);
  revalidatePath(`/proprietress/pupils/${pupilId}`);
}
