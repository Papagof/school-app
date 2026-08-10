"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createMeeting } from "@/app/actions/meetings";
import type { Enums } from "@/types/database.types";

type ClassOption = { id: string; name: string; arm: string | null };

export function MeetingForm({ classes }: { classes: ClassOption[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [agenda, setAgenda] = useState("");
  const [venueOrLink, setVenueOrLink] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [audienceScope, setAudienceScope] = useState<Enums<"meeting_audience_scope">>("all_parents");
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    if (!title || !startsAt) {
      setError("Title and date/time are required.");
      return;
    }
    setSaving(true);
    try {
      await createMeeting({
        title,
        agenda: agenda || undefined,
        venueOrLink: venueOrLink || undefined,
        startsAt: new Date(startsAt).toISOString(),
        audienceScope,
        classId: audienceScope === "class_parents" ? classId : undefined,
      });
      setTitle("");
      setAgenda("");
      setVenueOrLink("");
      setStartsAt("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Schedule a meeting</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input value={venueOrLink} onChange={(e) => setVenueOrLink(e.target.value)} placeholder="Venue or link" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <textarea
          value={agenda}
          onChange={(e) => setAgenda(e.target.value)}
          placeholder="Agenda / description"
          rows={2}
          className="col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="col-span-2 flex items-center gap-3">
          <select
            value={audienceScope}
            onChange={(e) => setAudienceScope(e.target.value as Enums<"meeting_audience_scope">)}
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="all_parents">All parents</option>
            <option value="class_parents">Parents of one class</option>
            <option value="all_staff">All staff</option>
          </select>
          {audienceScope === "class_parents" && (
            <select value={classId} onChange={(e) => setClassId(e.target.value)} className="rounded-md border border-slate-300 px-2 py-1.5 text-sm">
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.arm ? ` ${c.arm}` : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
      <button
        onClick={handleSubmit}
        disabled={saving}
        className="mt-3 rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Scheduling..." : "Schedule meeting"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
