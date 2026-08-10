"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function upsertFeeItem(input: {
  id?: string;
  name: string;
  description?: string;
  isMandatory: boolean;
  isBusFeeItem?: boolean;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("fee_items").upsert({
    id: input.id,
    name: input.name,
    description: input.description || null,
    is_mandatory: input.isMandatory,
    is_bus_fee_item: input.isBusFeeItem ?? false,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/fees");
}

export async function upsertFeeRate(input: {
  feeItemId: string;
  classId: string;
  termId: string;
  amount: number;
}) {
  const supabase = await createClient();
  const { error } = await supabase.from("fee_item_class_rates").upsert(
    { fee_item_id: input.feeItemId, class_id: input.classId, term_id: input.termId, amount: input.amount },
    { onConflict: "fee_item_id,class_id,term_id" }
  );
  if (error) throw new Error(error.message);
  revalidatePath("/proprietress/fees");
}

export async function generateFeeBillsForClass(classId: string, termId: string) {
  const supabase = await createClient();
  const { data: pupils, error: pupilsError } = await supabase
    .from("pupils")
    .select("id")
    .eq("class_id", classId)
    .eq("status", "active");
  if (pupilsError) throw new Error(pupilsError.message);

  for (const pupil of pupils ?? []) {
    const { error } = await supabase.rpc("fn_generate_fee_bill", {
      p_pupil_id: pupil.id,
      p_term_id: termId,
    });
    if (error) throw new Error(error.message);
  }
  revalidatePath("/proprietress/fees");
}

export async function setFeeLineOptIn(feeBillLineId: string, optedIn: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("fn_set_fee_line_optin", {
    p_fee_bill_line_id: feeBillLineId,
    p_opted_in: optedIn,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/parent/fees");
}

export async function payFeeLines(guardianId: string, lines: { feeBillLineId: string; amount: number }[]) {
  const supabase = await createClient();
  if (lines.length === 0) throw new Error("Select at least one item to pay.");
  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  const reference = `STUB-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const { data: payment, error: paymentError } = await supabase
    .from("payments")
    .insert({ guardian_id: guardianId, amount: total, method: "stub", status: "success", reference })
    .select("id, family_transaction_id")
    .single();
  if (paymentError) throw new Error(paymentError.message);

  const allocations = lines.map((l) => ({
    payment_id: payment.id,
    fee_bill_line_id: l.feeBillLineId,
    amount_allocated: l.amount,
  }));
  const { error: allocError } = await supabase.from("payment_allocations").insert(allocations);
  if (allocError) throw new Error(allocError.message);

  revalidatePath("/parent/fees");
  return payment;
}
