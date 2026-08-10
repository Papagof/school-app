"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePupil, addGuardianToPupil, searchGuardians } from "@/app/actions/pupils";
import type { Enums } from "@/types/database.types";

type ClassOption = { id: string; name: string; arm: string | null };
type GuardianResult = { id: string; full_name: string; phone: string | null; email: string | null };

export function PupilEditPanel({
  pupilId,
  currentClassId,
  currentStatus,
  classes,
}: {
  pupilId: string;
  currentClassId: string | null;
  currentStatus: Enums<"pupil_status">;
  classes: ClassOption[];
}) {
  const router = useRouter();
  const [classId, setClassId] = useState(currentClassId ?? "");
  const [status, setStatus] = useState<Enums<"pupil_status">>(currentStatus);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await updatePupil(pupilId, { class_id: classId || null, status });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label className="block text-xs font-medium text-slate-700">Class</label>
        <select
          value={classId}
          onChange={(e) => setClassId(e.target.value)}
          className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">Unassigned</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.arm ? ` ${c.arm}` : ""}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-slate-700">Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as Enums<"pupil_status">)}
          className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="active">Active</option>
          <option value="graduated">Graduated</option>
          <option value="withdrawn">Withdrawn</option>
          <option value="transferred">Transferred</option>
        </select>
      </div>
      <button
        onClick={handleSave}
        disabled={saving}
        className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {saving ? "Saving..." : "Save"}
      </button>
    </div>
  );
}

export function AddGuardianPanel({ pupilId }: { pupilId: string }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GuardianResult[]>([]);
  const [selected, setSelected] = useState<GuardianResult | null>(null);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [relationship, setRelationship] = useState("mother");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSearch(value: string) {
    setQuery(value);
    setSelected(null);
    if (value.trim().length < 2) {
      setResults([]);
      return;
    }
    setResults(await searchGuardians(value));
  }

  async function handleAdd() {
    setError(null);
    if (!selected && !newName) {
      setError("Search for a guardian or enter a new one.");
      return;
    }
    setSaving(true);
    try {
      await addGuardianToPupil(pupilId, {
        guardianId: selected?.id,
        newGuardian: selected ? undefined : { fullName: newName, phone: newPhone || undefined, email: newEmail || undefined },
        relationship,
        isPrimary: false,
      });
      setOpen(false);
      setQuery("");
      setNewName("");
      setNewPhone("");
      setNewEmail("");
      setSelected(null);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="text-xs font-medium text-slate-600 hover:text-slate-900">
        + Add another guardian
      </button>
    );
  }

  return (
    <div className="rounded-md border border-slate-200 p-3">
      <input
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search guardians"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-slate-100 rounded-md border border-slate-200">
          {results.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => {
                  setSelected(g);
                  setResults([]);
                  setQuery(g.full_name);
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
              >
                {g.full_name} {g.phone ? `· ${g.phone}` : ""}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!selected && (
        <div className="mt-2 grid grid-cols-3 gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Full name"
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <input
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="Phone"
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <input
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="Email"
            className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
        </div>
      )}
      <div className="mt-2 flex items-center gap-2">
        <select
          value={relationship}
          onChange={(e) => setRelationship(e.target.value)}
          className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
        >
          <option value="mother">Mother</option>
          <option value="father">Father</option>
          <option value="guardian">Guardian</option>
          <option value="other">Other</option>
        </select>
        <button
          onClick={handleAdd}
          disabled={saving}
          className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? "Adding..." : "Add"}
        </button>
        <button onClick={() => setOpen(false)} className="text-sm text-slate-500">
          Cancel
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
