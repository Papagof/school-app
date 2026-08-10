"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createSession,
  setCurrentSession,
  createTerm,
  setCurrentTerm,
  upsertAssessmentComponent,
  upsertGradeScaleRow,
} from "@/app/actions/terms";

type Session = { id: string; name: string; start_date: string; end_date: string; is_current: boolean };
type Term = { id: string; session_id: string; name: string; term_order: number; is_current: boolean };
type AssessmentComponent = { id: string; term_id: string; name: string; weight: number; max_score: number };
type GradeRow = { id: string; session_id: string; grade_letter: string; min_score: number; max_score: number; remark: string | null };

export function SessionsAndTermsPanel({ sessions, terms }: { sessions: Session[]; terms: Term[] }) {
  const router = useRouter();
  const [sessionName, setSessionName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [termSessionId, setTermSessionId] = useState(sessions[0]?.id ?? "");
  const [termName, setTermName] = useState("First Term");
  const [termOrder, setTermOrder] = useState(1);
  const [termStart, setTermStart] = useState("");
  const [termEnd, setTermEnd] = useState("");
  const [nextTermBegins, setNextTermBegins] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleCreateSession() {
    if (!sessionName || !startDate || !endDate) return;
    setSaving(true);
    try {
      await createSession({ name: sessionName, startDate, endDate });
      setSessionName("");
      setStartDate("");
      setEndDate("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateTerm() {
    if (!termSessionId || !termName || !termStart || !termEnd) return;
    setSaving(true);
    try {
      await createTerm({
        sessionId: termSessionId,
        name: termName,
        termOrder,
        startDate: termStart,
        endDate: termEnd,
        nextTermBegins: nextTermBegins || undefined,
      });
      setTermStart("");
      setTermEnd("");
      setNextTermBegins("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Academic sessions</h2>
        <div className="mt-3 space-y-2">
          <input
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
            placeholder="2025/2026"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <button
            onClick={handleCreateSession}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Add session
          </button>
        </div>
        <ul className="mt-4 space-y-1">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between text-sm">
              <span className={s.is_current ? "font-medium text-slate-900" : "text-slate-600"}>
                {s.name} {s.is_current && "(current)"}
              </span>
              {!s.is_current && (
                <button
                  onClick={async () => {
                    await setCurrentSession(s.id);
                    router.refresh();
                  }}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Set current
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Terms</h2>
        <div className="mt-3 space-y-2">
          <select value={termSessionId} onChange={(e) => setTermSessionId(e.target.value)} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
            <option value="">Select session</option>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select value={termName} onChange={(e) => setTermName(e.target.value)} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm">
              <option>First Term</option>
              <option>Second Term</option>
              <option>Third Term</option>
            </select>
            <select
              value={termOrder}
              onChange={(e) => setTermOrder(Number(e.target.value))}
              className="w-20 rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
            </select>
          </div>
          <div className="flex gap-2">
            <input type="date" value={termStart} onChange={(e) => setTermStart(e.target.value)} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
            <input type="date" value={termEnd} onChange={(e) => setTermEnd(e.target.value)} className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <input
            type="date"
            value={nextTermBegins}
            onChange={(e) => setNextTermBegins(e.target.value)}
            placeholder="Next term begins"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            onClick={handleCreateTerm}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Add term
          </button>
        </div>
        <ul className="mt-4 space-y-1">
          {terms.map((t) => (
            <li key={t.id} className="flex items-center justify-between text-sm">
              <span className={t.is_current ? "font-medium text-slate-900" : "text-slate-600"}>
                {t.name} {t.is_current && "(current)"}
              </span>
              {!t.is_current && (
                <button
                  onClick={async () => {
                    await setCurrentTerm(t.id);
                    router.refresh();
                  }}
                  className="text-xs text-slate-500 hover:text-slate-900"
                >
                  Set current
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function AssessmentComponentsPanel({ terms, components }: { terms: Term[]; components: AssessmentComponent[] }) {
  const router = useRouter();
  const [termId, setTermId] = useState(terms.find((t) => t.is_current)?.id ?? terms[0]?.id ?? "");
  const rows = components.filter((c) => c.term_id === termId);
  const [saving, setSaving] = useState(false);

  async function handleSave(row: AssessmentComponent, weight: number, maxScore: number) {
    setSaving(true);
    try {
      await upsertAssessmentComponent({
        id: row.id,
        termId,
        name: row.name,
        weight,
        maxScore,
        sortOrder: 0,
      });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Assessment weighting</h2>
      <select value={termId} onChange={(e) => setTermId(e.target.value)} className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
        {terms.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase text-slate-500">
            <th className="py-1">Component</th>
            <th className="py-1">Weight (%)</th>
            <th className="py-1">Max score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <ComponentRow key={r.id} row={r} onSave={handleSave} saving={saving} />
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs text-slate-500">Weights should sum to 100.</p>
    </div>
  );
}

function ComponentRow({
  row,
  onSave,
  saving,
}: {
  row: AssessmentComponent;
  onSave: (row: AssessmentComponent, weight: number, maxScore: number) => void;
  saving: boolean;
}) {
  const [weight, setWeight] = useState(row.weight);
  const [maxScore, setMaxScore] = useState(row.max_score);
  return (
    <tr className="border-t border-slate-100">
      <td className="py-1.5">{row.name}</td>
      <td className="py-1.5">
        <input
          type="number"
          value={weight}
          onChange={(e) => setWeight(Number(e.target.value))}
          className="w-20 rounded-md border border-slate-300 px-2 py-1"
        />
      </td>
      <td className="py-1.5">
        <input
          type="number"
          value={maxScore}
          onChange={(e) => setMaxScore(Number(e.target.value))}
          className="w-20 rounded-md border border-slate-300 px-2 py-1"
        />
      </td>
      <td>
        <button
          disabled={saving}
          onClick={() => onSave(row, weight, maxScore)}
          className="ml-2 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          Save
        </button>
      </td>
    </tr>
  );
}

export function GradeScalePanel({ sessions, gradeScale }: { sessions: Session[]; gradeScale: GradeRow[] }) {
  const router = useRouter();
  const [sessionId, setSessionId] = useState(sessions.find((s) => s.is_current)?.id ?? sessions[0]?.id ?? "");
  const rows = gradeScale.filter((g) => g.session_id === sessionId);
  const [newLetter, setNewLetter] = useState("");
  const [newMin, setNewMin] = useState(0);
  const [newMax, setNewMax] = useState(0);
  const [newRemark, setNewRemark] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleAdd() {
    if (!sessionId || !newLetter) return;
    setSaving(true);
    try {
      await upsertGradeScaleRow({ sessionId, gradeLetter: newLetter, minScore: newMin, maxScore: newMax, remark: newRemark || undefined });
      setNewLetter("");
      setNewMin(0);
      setNewMax(0);
      setNewRemark("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-sm font-semibold text-slate-900">Grading scale</h2>
      <select value={sessionId} onChange={(e) => setSessionId(e.target.value)} className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm">
        {sessions.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
      <table className="mt-3 w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase text-slate-500">
            <th className="py-1">Grade</th>
            <th className="py-1">Min</th>
            <th className="py-1">Max</th>
            <th className="py-1">Remark</th>
          </tr>
        </thead>
        <tbody>
          {rows
            .sort((a, b) => b.min_score - a.min_score)
            .map((r) => (
              <tr key={r.id} className="border-t border-slate-100">
                <td className="py-1.5 font-medium">{r.grade_letter}</td>
                <td className="py-1.5">{r.min_score}</td>
                <td className="py-1.5">{r.max_score}</td>
                <td className="py-1.5">{r.remark}</td>
              </tr>
            ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <input value={newLetter} onChange={(e) => setNewLetter(e.target.value)} placeholder="A" className="w-14 rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        <input type="number" value={newMin} onChange={(e) => setNewMin(Number(e.target.value))} placeholder="Min" className="w-20 rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        <input type="number" value={newMax} onChange={(e) => setNewMax(Number(e.target.value))} placeholder="Max" className="w-20 rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        <input value={newRemark} onChange={(e) => setNewRemark(e.target.value)} placeholder="Excellent" className="flex-1 rounded-md border border-slate-300 px-2 py-1.5 text-sm" />
        <button
          onClick={handleAdd}
          disabled={saving}
          className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Add / update
        </button>
      </div>
    </div>
  );
}
