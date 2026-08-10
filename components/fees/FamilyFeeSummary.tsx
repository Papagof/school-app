"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { setFeeLineOptIn, payFeeLines } from "@/app/actions/fees";

type Line = {
  id: string;
  itemName: string;
  isMandatory: boolean;
  amount: number;
  amountPaid: number;
  isOptedIn: boolean;
  status: string;
};
type ChildBill = { pupilId: string; pupilName: string; termName: string; lines: Line[] };

export function FamilyFeeSummary({ guardianId, children }: { guardianId: string; children: ChildBill[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState<{ reference?: string; total: number; items: { pupil: string; item: string; amount: number }[] } | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const payableLines = useMemo(
    () =>
      children.flatMap((c) =>
        c.lines
          .filter((l) => l.isOptedIn && l.amount - l.amountPaid > 0)
          .map((l) => ({ ...l, pupilName: c.pupilName, balance: l.amount - l.amountPaid }))
      ),
    [children]
  );

  const grandTotalOwing = payableLines.reduce((sum, l) => sum + l.balance, 0);
  const selectedTotal = payableLines.filter((l) => selected.has(l.id)).reduce((sum, l) => sum + l.balance, 0);

  function toggleLine(lineId: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(lineId)) next.delete(lineId);
      else next.add(lineId);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(payableLines.map((l) => l.id)));
  }

  async function handleOptIn(lineId: string, optIn: boolean) {
    await setFeeLineOptIn(lineId, optIn);
    router.refresh();
  }

  async function handlePay() {
    setError(null);
    const lines = payableLines.filter((l) => selected.has(l.id));
    if (lines.length === 0) {
      setError("Select at least one item to pay.");
      return;
    }
    setSaving(true);
    try {
      const payment = await payFeeLines(
        guardianId,
        lines.map((l) => ({ feeBillLineId: l.id, amount: l.balance }))
      );
      setReceipt({
        reference: payment?.id,
        total: lines.reduce((sum, l) => sum + l.balance, 0),
        items: lines.map((l) => ({ pupil: l.pupilName, item: l.itemName, amount: l.balance })),
      });
      setSelected(new Set());
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">Family fee summary</h2>
          <p className="text-sm text-slate-700">
            Total outstanding: <span className="font-semibold">₦{grandTotalOwing.toLocaleString()}</span>
          </p>
        </div>

        {children.map((c) => (
          <div key={c.pupilId} className="mt-4">
            <p className="text-sm font-medium text-slate-900">
              {c.pupilName} <span className="font-normal text-slate-500">· {c.termName}</span>
            </p>
            <table className="mt-2 w-full text-sm">
              <tbody>
                {c.lines.map((l) => {
                  const balance = l.amount - l.amountPaid;
                  const payable = l.isOptedIn && balance > 0;
                  return (
                    <tr key={l.id} className="border-t border-slate-100">
                      <td className="w-6 py-1.5">
                        {payable && <input type="checkbox" checked={selected.has(l.id)} onChange={() => toggleLine(l.id)} />}
                      </td>
                      <td className="py-1.5">
                        {l.itemName} {!l.isMandatory && <span className="text-xs text-slate-400">(optional)</span>}
                      </td>
                      <td className="py-1.5 text-right text-slate-700">
                        ₦{l.amountPaid.toLocaleString()} / ₦{l.amount.toLocaleString()}
                      </td>
                      <td className="py-1.5 text-right">
                        {!l.isMandatory && l.amountPaid === 0 && (
                          <label className="flex items-center justify-end gap-1 text-xs text-slate-500">
                            <input type="checkbox" checked={l.isOptedIn} onChange={(e) => handleOptIn(l.id, e.target.checked)} />
                            opted in
                          </label>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button onClick={selectAll} className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-50">
          Pay All
        </button>
        <button
          onClick={handlePay}
          disabled={saving || selected.size === 0}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? "Processing..." : `Pay selected (₦${selectedTotal.toLocaleString()})`}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {receipt && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <h2 className="text-sm font-semibold text-green-900">Payment successful</h2>
          <p className="text-sm text-green-800">Total paid: ₦{receipt.total.toLocaleString()}</p>
          <ul className="mt-2 space-y-1 text-xs text-green-800">
            {receipt.items.map((i, idx) => (
              <li key={idx}>
                {i.pupil} — {i.item}: ₦{i.amount.toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
