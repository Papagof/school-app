"use client";

import { Fragment, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import type { ReportCardData } from "@/lib/report-card";

export function ReportCardView({
  data,
  compareData,
  pdfHref,
}: {
  data: ReportCardData;
  compareData?: ReportCardData | null;
  pdfHref?: string;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  const { pupil, term, reportCard, subjects, affectiveRatings, gradeScale, feeStatus, trend } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{term.name} Result Sheet</h1>
          <p className="text-sm text-slate-500">{term.sessionName} Session</p>
        </div>
        <div className="flex items-center gap-2">
          {compareData && (
            <button
              onClick={() => setShowCompare((v) => !v)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              {showCompare ? "Hide" : "Compare with previous term"}
            </button>
          )}
          {pdfHref && (
            <a
              href={pdfHref}
              target="_blank"
              rel="noreferrer"
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
            >
              Download PDF
            </a>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-base font-medium text-slate-900">{pupil.fullName}</p>
            <p className="text-sm text-slate-500">
              {pupil.pupilIdCode} · {pupil.className} · {pupil.gender ?? "-"}
            </p>
          </div>
          {reportCard && (
            <div className="text-right text-sm text-slate-600">
              <p>School opened {reportCard.timesSchoolOpened ?? 0} times</p>
              <p>Present {reportCard.timesPresent ?? 0} · Absent {reportCard.timesAbsent ?? 0}</p>
              {term.nextTermBegins && <p>Next term begins {term.nextTermBegins}</p>}
            </div>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <Th>Subject</Th>
              <Th>Total</Th>
              <Th>Grade</Th>
              <Th>Class Average</Th>
              <Th>Position</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subjects.map((s) => (
              <Fragment key={s.classSubjectId}>
                <tr
                  onClick={() => setExpanded(expanded === s.classSubjectId ? null : s.classSubjectId)}
                  className="cursor-pointer hover:bg-slate-50"
                >
                  <td className="px-4 py-2 text-slate-900">{s.subjectName}</td>
                  <td className="px-4 py-2 text-slate-700">{s.totalScore?.toFixed(1) ?? "-"}</td>
                  <td className="px-4 py-2 text-slate-700">{s.gradeLetter ?? "-"}</td>
                  <td className="px-4 py-2 text-slate-700">{s.classAverage?.toFixed(1) ?? "-"}</td>
                  <td className="px-4 py-2 text-slate-700">{s.positionInSubject ?? "-"}</td>
                </tr>
                {expanded === s.classSubjectId && (
                  <tr className="bg-slate-50">
                    <td colSpan={5} className="px-4 py-2">
                      <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                        {s.breakdown.map((b) => (
                          <span key={b.componentName}>
                            {b.componentName}: {b.score}/{b.maxScore}
                          </span>
                        ))}
                        {s.breakdown.length === 0 && <span>No scores entered yet.</span>}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
        <div className="border-t border-slate-200 px-4 py-2 text-sm font-medium text-slate-900">
          Overall average: {reportCard?.averageScore?.toFixed(1) ?? "-"} · Position: {reportCard?.overallPosition ?? "-"} of{" "}
          {reportCard?.classSize ?? "-"}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Grading key</h2>
        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
          {gradeScale.map((g) => (
            <span key={g.gradeLetter}>
              {g.gradeLetter} = {g.minScore}-{g.maxScore} ({g.remark})
            </span>
          ))}
        </div>
      </div>

      {affectiveRatings.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Affective & psychomotor domain</h2>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {affectiveRatings.map((r) => (
              <div key={r.traitName} className="flex items-center justify-between rounded-md border border-slate-100 px-2 py-1">
                <span className="text-slate-600">{r.traitName}</span>
                <span className="font-medium text-slate-900">{r.rating}/5</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Remarks</h2>
        <p className="mt-2 text-sm text-slate-700">
          <span className="font-medium">Class teacher: </span>
          {reportCard?.classTeacherComment ?? "-"}
        </p>
        <p className="mt-1 text-sm text-slate-700">
          <span className="font-medium">Proprietress: </span>
          {reportCard?.proprietressComment ?? "-"}
        </p>
      </div>

      {feeStatus && (
        <p className="text-xs text-slate-500">
          Fee status this term: {feeStatus === "paid" ? "Fees fully paid" : "Balance outstanding — see Fees tab"}
        </p>
      )}

      {trend.length > 1 && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Performance trend</h2>
          <div className="mt-2 h-48 w-full">
            <ResponsiveContainer>
              <LineChart data={trend}>
                <XAxis dataKey="termLabel" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="averageScore" stroke="#0f172a" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {showCompare && compareData && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Previous term: {compareData.term.name}</h2>
          <table className="mt-2 w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500">
                <th className="py-1">Subject</th>
                <th className="py-1">Total</th>
                <th className="py-1">Grade</th>
              </tr>
            </thead>
            <tbody>
              {compareData.subjects.map((s) => (
                <tr key={s.classSubjectId} className="border-t border-slate-100">
                  <td className="py-1.5">{s.subjectName}</td>
                  <td className="py-1.5">{s.totalScore?.toFixed(1) ?? "-"}</td>
                  <td className="py-1.5">{s.gradeLetter ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-4 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
      {children}
    </th>
  );
}
