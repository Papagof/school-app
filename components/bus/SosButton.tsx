"use client";

import { useState } from "react";
import { raiseSosAlert } from "@/app/actions/bus-trips";

export function SosButton({ tripId }: { tripId: string }) {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleClick() {
    if (!confirm("Send an emergency SOS alert to the school?")) return;
    setSending(true);
    try {
      await raiseSosAlert(tripId);
      setSent(true);
    } finally {
      setSending(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={sending || sent}
      className="rounded-md bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
    >
      {sent ? "SOS SENT" : sending ? "SENDING..." : "SOS"}
    </button>
  );
}
