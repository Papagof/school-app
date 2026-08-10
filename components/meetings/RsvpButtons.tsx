"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { rsvpToMeeting } from "@/app/actions/meetings";
import type { Enums } from "@/types/database.types";

export function RsvpButtons({ meetingId, current }: { meetingId: string; current: Enums<"rsvp_response"> | null }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function handleClick(response: Enums<"rsvp_response">) {
    setSaving(true);
    try {
      await rsvpToMeeting(meetingId, response);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const options: { value: Enums<"rsvp_response">; label: string }[] = [
    { value: "attending", label: "Attending" },
    { value: "maybe", label: "Maybe" },
    { value: "not_attending", label: "Not attending" },
  ];

  return (
    <div className="flex gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => handleClick(o.value)}
          disabled={saving}
          className={`rounded-md border px-3 py-1.5 text-xs font-medium disabled:opacity-50 ${
            current === o.value ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 text-slate-700 hover:bg-slate-50"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
