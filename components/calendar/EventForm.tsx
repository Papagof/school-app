"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCalendarEvent } from "@/app/actions/calendar";
import type { Enums } from "@/types/database.types";

type ClassOption = { id: string; name: string; arm: string | null };

export function EventForm({ classes, allowSchoolWide }: { classes: ClassOption[]; allowSchoolWide: boolean }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venue, setVenue] = useState("");
  const [startAt, setStartAt] = useState("");
  const [scope, setScope] = useState<Enums<"announcement_scope">>(allowSchoolWide ? "school_wide" : "class");
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    if (!title || !startAt) {
      setError("Title and date/time are required.");
      return;
    }
    setSaving(true);
    try {
      await createCalendarEvent({
        title,
        description: description || undefined,
        venue: venue || undefined,
        startAt: new Date(startAt).toISOString(),
        scope,
        classId: scope === "class" ? classId : undefined,
      });
      setTitle("");
      setDescription("");
      setVenue("");
      setStartAt("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Add event</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue" className="rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description"
          rows={2}
          className="col-span-2 rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="col-span-2 flex items-center gap-3">
          {allowSchoolWide && (
            <label className="flex items-center gap-1.5 text-sm">
              <input type="radio" checked={scope === "school_wide"} onChange={() => setScope("school_wide")} />
              School-wide
            </label>
          )}
          <label className="flex items-center gap-1.5 text-sm">
            <input type="radio" checked={scope === "class"} onChange={() => setScope("class")} />
            My class
          </label>
          {scope === "class" && (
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
        {saving ? "Adding..." : "Add event"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
