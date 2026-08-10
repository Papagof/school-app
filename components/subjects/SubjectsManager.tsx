"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createSubject, assignSubjectToClass, removeClassSubject } from "@/app/actions/subjects";

type Subject = { id: string; name: string; code: string | null };
type ClassOption = { id: string; name: string; arm: string | null };
type Teacher = { id: string; full_name: string };
type ClassSubject = { id: string; class_id: string; subject_id: string; subject_teacher_id: string | null; is_active: boolean };

export function SubjectsManager({
  subjects,
  classes,
  teachers,
  classSubjects,
}: {
  subjects: Subject[];
  classes: ClassOption[];
  teachers: Teacher[];
  classSubjects: ClassSubject[];
}) {
  const router = useRouter();
  const [newSubjectName, setNewSubjectName] = useState("");
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? "");
  const [addSubjectId, setAddSubjectId] = useState("");
  const [saving, setSaving] = useState(false);

  const assignedForClass = useMemo(
    () => classSubjects.filter((cs) => cs.class_id === selectedClassId && cs.is_active),
    [classSubjects, selectedClassId]
  );
  const assignedSubjectIds = new Set(assignedForClass.map((cs) => cs.subject_id));
  const availableToAdd = subjects.filter((s) => !assignedSubjectIds.has(s.id));

  async function handleCreateSubject() {
    if (!newSubjectName) return;
    setSaving(true);
    try {
      await createSubject({ name: newSubjectName });
      setNewSubjectName("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleAddToClass() {
    if (!selectedClassId || !addSubjectId) return;
    setSaving(true);
    try {
      await assignSubjectToClass({ classId: selectedClassId, subjectId: addSubjectId });
      setAddSubjectId("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleAssignTeacher(classSubjectId: string, subjectId: string, subjectTeacherId: string) {
    await assignSubjectToClass({ classId: selectedClassId, subjectId, subjectTeacherId: subjectTeacherId || undefined });
    router.refresh();
  }

  async function handleRemove(classSubjectId: string) {
    await removeClassSubject(classSubjectId);
    router.refresh();
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">All subjects</h2>
        <div className="mt-3 flex gap-2">
          <input
            value={newSubjectName}
            onChange={(e) => setNewSubjectName(e.target.value)}
            placeholder="New subject name"
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            onClick={handleCreateSubject}
            disabled={saving}
            className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Add
          </button>
        </div>
        <ul className="mt-3 divide-y divide-slate-100">
          {subjects.map((s) => (
            <li key={s.id} className="py-1.5 text-sm text-slate-700">
              {s.name}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Subjects per class</h2>
        <select
          value={selectedClassId}
          onChange={(e) => setSelectedClassId(e.target.value)}
          className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.arm ? ` ${c.arm}` : ""}
            </option>
          ))}
        </select>

        <ul className="mt-3 space-y-2">
          {assignedForClass.map((cs) => {
            const subject = subjects.find((s) => s.id === cs.subject_id);
            return (
              <li key={cs.id} className="flex items-center justify-between gap-2 rounded-md border border-slate-100 px-3 py-2">
                <span className="text-sm text-slate-900">{subject?.name}</span>
                <div className="flex items-center gap-2">
                  <select
                    defaultValue={cs.subject_teacher_id ?? ""}
                    onChange={(e) => handleAssignTeacher(cs.id, cs.subject_id, e.target.value)}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                  >
                    <option value="">No teacher</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => handleRemove(cs.id)} className="text-xs text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
          {assignedForClass.length === 0 && <p className="text-sm text-slate-500">No subjects assigned yet.</p>}
        </ul>

        {availableToAdd.length > 0 && (
          <div className="mt-3 flex gap-2">
            <select
              value={addSubjectId}
              onChange={(e) => setAddSubjectId(e.target.value)}
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Add a subject...</option>
              {availableToAdd.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              onClick={handleAddToClass}
              disabled={saving}
              className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Add
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
