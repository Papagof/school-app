"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getOrCreateConversation } from "@/app/actions/messaging";

type Option = { profileId: string; label: string; pupilId?: string };

export function NewConversationForm({ guardianId, options, basePath }: { guardianId: string; options: Option[]; basePath: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState(options[0]?.profileId ?? "");
  const [loading, setLoading] = useState(false);

  async function handleStart() {
    const option = options.find((o) => o.profileId === selected);
    if (!option) return;
    setLoading(true);
    try {
      const id = await getOrCreateConversation(guardianId, option.profileId, option.pupilId);
      router.push(`${basePath}?conversation=${id}`);
    } finally {
      setLoading(false);
    }
  }

  if (options.length === 0) return null;

  return (
    <div className="flex items-center gap-2 border-b border-slate-200 p-3">
      <select value={selected} onChange={(e) => setSelected(e.target.value)} className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm">
        {options.map((o) => (
          <option key={o.profileId + (o.pupilId ?? "")} value={o.profileId}>
            {o.label}
          </option>
        ))}
      </select>
      <button
        onClick={handleStart}
        disabled={loading}
        className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        Start / open chat
      </button>
    </div>
  );
}
