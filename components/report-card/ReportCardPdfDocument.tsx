import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import type { ReportCardData } from "@/lib/report-card";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, fontFamily: "Helvetica" },
  header: { textAlign: "center", marginBottom: 12 },
  schoolName: { fontSize: 16, fontWeight: 700 },
  reportTitle: { fontSize: 11, marginTop: 4, color: "#334155" },
  pupilBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#cbd5e1",
    paddingVertical: 6,
    marginBottom: 10,
  },
  table: { borderWidth: 1, borderColor: "#cbd5e1", marginBottom: 10 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderColor: "#e2e8f0" },
  tableHeaderRow: { flexDirection: "row", backgroundColor: "#f1f5f9", fontWeight: 700 },
  cell: { padding: 4, flex: 1 },
  cellSubject: { padding: 4, flex: 2 },
  section: { marginBottom: 10 },
  sectionTitle: { fontSize: 11, fontWeight: 700, marginBottom: 4 },
  gradeKey: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  footer: { marginTop: 16, fontSize: 8, color: "#64748b" },
});

export function ReportCardPdfDocument({ data, schoolName }: { data: ReportCardData; schoolName: string }) {
  const { pupil, term, reportCard, subjects, affectiveRatings, gradeScale, feeStatus } = data;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.schoolName}>{schoolName}</Text>
          <Text style={styles.reportTitle}>
            {term.name} Result Sheet, {term.sessionName} Session
          </Text>
        </View>

        <View style={styles.pupilBar}>
          <View>
            <Text>Name: {pupil.fullName}</Text>
            <Text>Admission No: {pupil.admissionNumber}</Text>
          </View>
          <View>
            <Text>Class: {pupil.className}</Text>
            <Text>Gender: {pupil.gender ?? "-"}</Text>
          </View>
          <View>
            <Text>Times present: {reportCard?.timesPresent ?? 0}</Text>
            <Text>Times absent: {reportCard?.timesAbsent ?? 0}</Text>
          </View>
          <View>
            <Text>School opened: {reportCard?.timesSchoolOpened ?? 0}</Text>
            {term.nextTermBegins && <Text>Next term begins: {term.nextTermBegins}</Text>}
          </View>
        </View>

        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={styles.cellSubject}>Subject</Text>
            <Text style={styles.cell}>Total</Text>
            <Text style={styles.cell}>Grade</Text>
            <Text style={styles.cell}>Class Avg</Text>
            <Text style={styles.cell}>Position</Text>
          </View>
          {subjects.map((s) => (
            <View style={styles.tableRow} key={s.classSubjectId}>
              <Text style={styles.cellSubject}>{s.subjectName}</Text>
              <Text style={styles.cell}>{s.totalScore?.toFixed(1) ?? "-"}</Text>
              <Text style={styles.cell}>{s.gradeLetter ?? "-"}</Text>
              <Text style={styles.cell}>{s.classAverage?.toFixed(1) ?? "-"}</Text>
              <Text style={styles.cell}>{s.positionInSubject ?? "-"}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={{ fontWeight: 700 }}>
            Overall average: {reportCard?.averageScore?.toFixed(1) ?? "-"} · Position:{" "}
            {reportCard?.overallPosition ?? "-"} of {reportCard?.classSize ?? "-"}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Grading key</Text>
          <View style={styles.gradeKey}>
            {gradeScale.map((g) => (
              <Text key={g.gradeLetter}>
                {g.gradeLetter} = {g.minScore}-{g.maxScore} ({g.remark}){"   "}
              </Text>
            ))}
          </View>
        </View>

        {affectiveRatings.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Affective & psychomotor domain</Text>
            <View style={styles.gradeKey}>
              {affectiveRatings.map((r) => (
                <Text key={r.traitName}>
                  {r.traitName}: {r.rating}/5{"   "}
                </Text>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Remarks</Text>
          <Text>Class teacher: {reportCard?.classTeacherComment ?? "-"}</Text>
          <Text>Proprietress: {reportCard?.proprietressComment ?? "-"}</Text>
        </View>

        <View style={styles.footer}>
          <Text>
            Fee status: {feeStatus === "paid" ? "Fees fully paid" : "Balance outstanding - see Fees tab"}
          </Text>
          <Text>Generated {new Date().toLocaleString()}</Text>
        </View>
      </Page>
    </Document>
  );
}
