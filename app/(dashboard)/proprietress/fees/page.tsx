import { createClient } from "@/lib/supabase/server";
import { FeesConfigManager } from "@/components/fees/FeesConfigManager";

export default async function FeesPage() {
  const supabase = await createClient();
  const [{ data: feeItems }, { data: classes }, { data: terms }, { data: rates }] = await Promise.all([
    supabase.from("fee_items").select("id, name, description, is_mandatory, is_bus_fee_item").eq("is_active", true).order("name"),
    supabase.from("classes").select("id, name, arm").eq("is_active", true).order("name"),
    supabase.from("terms").select("id, name, is_current").order("term_order"),
    supabase.from("fee_item_class_rates").select("id, fee_item_id, class_id, term_id, amount"),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-slate-900">Fees</h1>
      <FeesConfigManager feeItems={feeItems ?? []} classes={classes ?? []} terms={terms ?? []} rates={rates ?? []} />
    </div>
  );
}
