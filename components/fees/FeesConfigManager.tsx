"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { upsertFeeItem, upsertFeeRate, generateFeeBillsForClass } from "@/app/actions/fees";

type FeeItem = { id: string; name: string; description: string | null; is_mandatory: boolean; is_bus_fee_item?: boolean };
type ClassOption = { id: string; name: string; arm: string | null };
type Term = { id: string; name: string; is_current: boolean };
type Rate = { id: string; fee_item_id: string; class_id: string; term_id: string; amount: number };

export function FeesConfigManager({
  feeItems,
  classes,
  terms,
  rates,
}: {
  feeItems: FeeItem[];
  classes: ClassOption[];
  terms: Term[];
  rates: Rate[];
}) {
  const router = useRouter();
  const [itemName, setItemName] = useState("");
  const [itemMandatory, setItemMandatory] = useState(true);
  const [itemIsBusFee, setItemIsBusFee] = useState(false);
  const [saving, setSaving] = useState(false);

  const [rateClassId, setRateClassId] = useState(classes[0]?.id ?? "");
  const [rateTermId, setRateTermId] = useState(terms.find((t) => t.is_current)?.id ?? terms[0]?.id ?? "");

  const [genClassId, setGenClassId] = useState(classes[0]?.id ?? "");
  const [genTermId, setGenTermId] = useState(terms.find((t) => t.is_current)?.id ?? terms[0]?.id ?? "");
  const [genMessage, setGenMessage] = useState<string | null>(null);

  async function handleCreateItem() {
    if (!itemName) return;
    setSaving(true);
    try {
      await upsertFeeItem({ name: itemName, isMandatory: itemMandatory, isBusFeeItem: itemIsBusFee });
      setItemName("");
      setItemIsBusFee(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleSetRate(feeItemId: string, amount: number) {
    if (!rateClassId || !rateTermId) return;
    await upsertFeeRate({ feeItemId, classId: rateClassId, termId: rateTermId, amount });
    router.refresh();
  }

  async function handleGenerate() {
    if (!genClassId || !genTermId) return;
    setGenMessage(null);
    setSaving(true);
    try {
      await generateFeeBillsForClass(genClassId, genTermId);
      setGenMessage("Bills generated for all active pupils in this class.");
      router.refresh();
    } catch (e) {
      setGenMessage(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Fee items</h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <input
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="e.g. School Bus"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={itemMandatory} onChange={(e) => setItemMandatory(e.target.checked)} />
            Mandatory
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={itemIsBusFee} onChange={(e) => setItemIsBusFee(e.target.checked)} />
            This is the bus/transport fee item
          </label>
          <button
            onClick={handleCreateItem}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Add fee item
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Rates by class & term</h2>
        <div className="mt-3 flex gap-3">
          <select value={rateClassId} onChange={(e) => setRateClassId(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.arm ? ` ${c.arm}` : ""}
              </option>
            ))}
          </select>
          <select value={rateTermId} onChange={(e) => setRateTermId(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
            {terms.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-500">
              <th className="py-1">Item</th>
              <th className="py-1">Mandatory?</th>
              <th className="py-1">Amount (₦)</th>
            </tr>
          </thead>
          <tbody>
            {feeItems.map((item) => {
              const existing = rates.find((r) => r.fee_item_id === item.id && r.class_id === rateClassId && r.term_id === rateTermId);
              return (
                <RateRow
                  key={`${rateClassId}-${rateTermId}-${item.id}`}
                  item={item}
                  amount={existing?.amount ?? 0}
                  onSave={handleSetRate}
                />
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Generate term bills</h2>
        <p className="mt-1 text-xs text-slate-500">
          Creates a fee bill for every active pupil in the class, using the mandatory items above (optional items start unopted).
        </p>
        <div className="mt-3 flex items-center gap-3">
          <select value={genClassId} onChange={(e) => setGenClassId(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.arm ? ` ${c.arm}` : ""}
              </option>
            ))}
          </select>
          <select value={genTermId} onChange={(e) => setGenTermId(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
            {terms.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleGenerate}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Generate bills
          </button>
        </div>
        {genMessage && <p className="mt-2 text-sm text-slate-700">{genMessage}</p>}
      </div>
    </div>
  );
}

function RateRow({
  item,
  amount,
  onSave,
}: {
  item: FeeItem;
  amount: number;
  onSave: (feeItemId: string, amount: number) => void;
}) {
  const [value, setValue] = useState(amount);
  return (
    <tr className="border-t border-slate-100">
      <td className="py-1.5">{item.name}</td>
      <td className="py-1.5">{item.is_mandatory ? "Mandatory" : "Optional"}</td>
      <td className="py-1.5">
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="w-28 rounded-md border border-slate-300 px-2 py-1"
          />
          <button onClick={() => onSave(item.id, value)} className="text-xs font-medium text-slate-600 hover:text-slate-900">
            Save
          </button>
        </div>
      </td>
    </tr>
  );
}
