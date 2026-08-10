"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { requestLeave, withdrawLeaveRequest } from "@/app/actions/staff-attendance";
import type { Enums } from "@/types/database.types";

type LeaveRow = {
  id: string;
  leave_type: Enums<"leave_type">;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: Enums<"leave_request_status">;
};

export function LeaveRequestForm({ history }: { history: LeaveRow[] }) {
  const router = useRouter();
  const [leaveType, setLeaveType] = useState<Enums<"leave_type">>("casual");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    if (!startDate || !endDate) {
      setError("Start and end date are required.");
      return;
    }
    setSaving(true);
    try {
      await requestLeave({ leaveType, startDate, endDate, reason: reason || undefined });
      setStartDate("");
      setEndDate("");
      setReason("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function handleWithdraw(id: string) {
    await withdrawLeaveRequest(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Request leave</h2>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">Type</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as Enums<"leave_type">)}
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="sick">Sick</option>
              <option value="casual">Casual</option>
              <option value="annual">Annual</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Start date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">End date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-medium text-slate-700">Reason</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Submit
          </button>
        </div>
        {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Dates</th>
              <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {history.map((h) => (
              <tr key={h.id}>
                <td className="px-4 py-2 capitalize text-slate-700">{h.leave_type}</td>
                <td className="px-4 py-2 text-slate-700">
                  {h.start_date} – {h.end_date}
                </td>
                <td className="px-4 py-2 capitalize text-slate-700">{h.status}</td>
                <td className="px-4 py-2">
                  {h.status === "pending" && (
                    <button onClick={() => handleWithdraw(h.id)} className="text-xs text-red-600 hover:underline">
                      Withdraw
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-slate-500">
                  No leave requests yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
