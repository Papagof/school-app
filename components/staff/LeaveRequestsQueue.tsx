"use client";

import { useRouter } from "next/navigation";
import { reviewLeaveRequest } from "@/app/actions/staff-attendance";
import type { Enums } from "@/types/database.types";

type Row = {
  id: string;
  leave_type: Enums<"leave_type">;
  start_date: string;
  end_date: string;
  reason: string | null;
  status: Enums<"leave_request_status">;
  profiles: { full_name: string } | null;
};

export function LeaveRequestsQueue({ requests }: { requests: Row[] }) {
  const router = useRouter();

  async function handleReview(id: string, status: "approved" | "declined") {
    await reviewLeaveRequest(id, status);
    router.refresh();
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Staff</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Type</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Dates</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Reason</th>
            <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {requests.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-2 text-slate-900">{r.profiles?.full_name}</td>
              <td className="px-4 py-2 capitalize text-slate-700">{r.leave_type}</td>
              <td className="px-4 py-2 text-slate-700">
                {r.start_date} – {r.end_date}
              </td>
              <td className="px-4 py-2 text-slate-700">{r.reason ?? "-"}</td>
              <td className="px-4 py-2 capitalize text-slate-700">{r.status}</td>
              <td className="px-4 py-2">
                {r.status === "pending" && (
                  <div className="flex gap-2">
                    <button onClick={() => handleReview(r.id, "approved")} className="text-xs font-medium text-green-700 hover:underline">
                      Approve
                    </button>
                    <button onClick={() => handleReview(r.id, "declined")} className="text-xs font-medium text-red-600 hover:underline">
                      Decline
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
          {requests.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                No leave requests.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
