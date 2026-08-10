"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createPupil, searchGuardians } from "@/app/actions/pupils";

type ClassOption = { id: string; name: string; arm: string | null };
type GuardianResult = { id: string; full_name: string; phone: string | null; email: string | null };

export function NewPupilForm({ classes }: { classes: ClassOption[] }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "">("");
  const [classId, setClassId] = useState("");
  const [admissionNumber, setAdmissionNumber] = useState("");
  const [homeAddress, setHomeAddress] = useState("");

  const [guardianQuery, setGuardianQuery] = useState("");
  const [guardianResults, setGuardianResults] = useState<GuardianResult[]>([]);
  const [selectedGuardian, setSelectedGuardian] = useState<GuardianResult | null>(null);
  const [newGuardianName, setNewGuardianName] = useState("");
  const [newGuardianPhone, setNewGuardianPhone] = useState("");
  const [newGuardianEmail, setNewGuardianEmail] = useState("");
  const [relationship, setRelationship] = useState("mother");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleGuardianSearch(value: string) {
    setGuardianQuery(value);
    setSelectedGuardian(null);
    if (value.trim().length < 2) {
      setGuardianResults([]);
      return;
    }
    const results = await searchGuardians(value);
    setGuardianResults(results);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    if (!classId) {
      setError("Select a class.");
      return;
    }
    if (!selectedGuardian && !newGuardianName) {
      setError("Select an existing guardian or enter a new guardian's name.");
      return;
    }

    setLoading(true);
    try {
      await createPupil({
        firstName,
        lastName,
        middleName: middleName || undefined,
        dateOfBirth: dateOfBirth || undefined,
        gender: gender || undefined,
        classId,
        admissionNumber,
        homeAddress: homeAddress || undefined,
        guardianId: selectedGuardian?.id,
        newGuardian: selectedGuardian
          ? undefined
          : { fullName: newGuardianName, phone: newGuardianPhone || undefined, email: newGuardianEmail || undefined, relationship },
      });
      router.push("/proprietress/pupils");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Pupil details</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Field label="First name" value={firstName} onChange={setFirstName} required />
          <Field label="Last name" value={lastName} onChange={setLastName} required />
          <Field label="Middle name" value={middleName} onChange={setMiddleName} />
          <Field label="Date of birth" type="date" value={dateOfBirth} onChange={setDateOfBirth} />
          <div>
            <label className="block text-xs font-medium text-slate-700">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as "male" | "female" | "")}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Class</label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Select a class</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.arm ? ` ${c.arm}` : ""}
                </option>
              ))}
            </select>
          </div>
          <Field label="Admission number" value={admissionNumber} onChange={setAdmissionNumber} required />
          <Field label="Home address" value={homeAddress} onChange={setHomeAddress} />
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Parent / Guardian</h2>
        <p className="mt-1 text-xs text-slate-500">
          Search for an existing guardian first (useful for siblings), or add a new one below.
        </p>

        <div className="mt-3">
          <label className="block text-xs font-medium text-slate-700">Search existing guardians</label>
          <input
            value={guardianQuery}
            onChange={(e) => handleGuardianSearch(e.target.value)}
            placeholder="Search by name, phone, or email"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          {guardianResults.length > 0 && (
            <ul className="mt-2 divide-y divide-slate-100 rounded-md border border-slate-200">
              {guardianResults.map((g) => (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGuardian(g);
                      setGuardianResults([]);
                      setGuardianQuery(g.full_name);
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-slate-50"
                  >
                    {g.full_name} {g.phone ? `· ${g.phone}` : ""} {g.email ? `· ${g.email}` : ""}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {selectedGuardian && (
            <p className="mt-2 text-xs text-green-700">Using existing guardian: {selectedGuardian.full_name}</p>
          )}
        </div>

        {!selectedGuardian && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="New guardian full name" value={newGuardianName} onChange={setNewGuardianName} />
            <Field label="Phone" value={newGuardianPhone} onChange={setNewGuardianPhone} />
            <Field label="Email" value={newGuardianEmail} onChange={setNewGuardianEmail} />
          </div>
        )}

        <div className="mt-3 w-48">
          <label className="block text-xs font-medium text-slate-700">Relationship</label>
          <select
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="mother">Mother</option>
            <option value="father">Father</option>
            <option value="guardian">Guardian</option>
            <option value="other">Other</option>
          </select>
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {loading ? "Saving..." : "Save pupil"}
      </button>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-700">{label}</label>
      <input
        type={type}
        value={value}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
