export type AttendanceStatus = "present" | "absent" | "late";

export interface Student {
  id: string;
  rollNo: string;
  name: string;
}

export interface Classroom {
  id: string;
  name: string;
  students: Student[];
}

// records[classId][YYYY-MM-DD][studentId] = status
export type AttendanceRecords = Record<string, Record<string, Record<string, AttendanceStatus>>>;

export interface AttendanceStore {
  classes: Classroom[];
  records: AttendanceRecords;
}

export interface StudentReportRow {
  student: Student;
  present: number;
  absent: number;
  late: number;
  totalMarked: number;
  percentage: number;
  lowAttendance: boolean;
}

export interface MonthlyReport {
  month: string;
  rows: StudentReportRow[];
  classAverage: number;
}

export function addClass(store: AttendanceStore, name: string, id = `cls-${Date.now()}`): AttendanceStore {
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Class name cannot be empty.");
  return {
    ...store,
    classes: [...store.classes, { id, name: trimmed, students: [] }],
  };
}

export function addStudent(
  store: AttendanceStore,
  classId: string,
  rollNo: string,
  name: string,
  id = `stu-${Date.now()}`,
): AttendanceStore {
  const cleanName = name.trim();
  const cleanRoll = rollNo.trim();
  if (!cleanName || !cleanRoll) throw new Error("Roll number and student name are required.");
  return {
    ...store,
    classes: store.classes.map((c) =>
      c.id === classId ? { ...c, students: [...c.students, { id, rollNo: cleanRoll, name: cleanName }] } : c,
    ),
  };
}

export function removeStudent(store: AttendanceStore, classId: string, studentId: string): AttendanceStore {
  return {
    ...store,
    classes: store.classes.map((c) =>
      c.id === classId ? { ...c, students: c.students.filter((s) => s.id !== studentId) } : c,
    ),
  };
}

export function markStatus(
  store: AttendanceStore,
  classId: string,
  date: string,
  studentId: string,
  status: AttendanceStatus,
): AttendanceStore {
  const classRec = store.records[classId] || {};
  const dayRec = classRec[date] || {};
  return {
    ...store,
    records: {
      ...store.records,
      [classId]: {
        ...classRec,
        [date]: {
          ...dayRec,
          [studentId]: status,
        },
      },
    },
  };
}

export function markAllPresent(store: AttendanceStore, classId: string, date: string): AttendanceStore {
  const cls = store.classes.find((c) => c.id === classId);
  if (!cls) return store;
  const dayRec: Record<string, AttendanceStatus> = {};
  for (const s of cls.students) {
    dayRec[s.id] = "present";
  }
  return {
    ...store,
    records: {
      ...store.records,
      [classId]: {
        ...(store.records[classId] || {}),
        [date]: dayRec,
      },
    },
  };
}

export function computeMonthlyReport(
  cls: Classroom,
  records: AttendanceRecords,
  monthYYYYMM: string,
  thresholdPct = 75,
): MonthlyReport {
  const classDates = records[cls.id] || {};
  const matchingDates = Object.keys(classDates).filter((d) => d.startsWith(`${monthYYYYMM}-`));

  const rows: StudentReportRow[] = cls.students.map((student) => {
    let present = 0;
    let absent = 0;
    let late = 0;
    for (const d of matchingDates) {
      const status = classDates[d]?.[student.id];
      if (status === "present") present++;
      else if (status === "absent") absent++;
      else if (status === "late") late++;
    }
    const totalMarked = present + absent + late;
    // Count late as attended (or partial 100% present+late) for standard college attendance
    const attended = present + late;
    const percentage = totalMarked > 0 ? Math.round((attended / totalMarked) * 1000) / 10 : 0;
    return {
      student,
      present,
      absent,
      late,
      totalMarked,
      percentage,
      lowAttendance: totalMarked > 0 && percentage < thresholdPct,
    };
  });

  const nonZero = rows.filter((r) => r.totalMarked > 0);
  const classAverage =
    nonZero.length > 0
      ? Math.round((nonZero.reduce((s, r) => s + r.percentage, 0) / nonZero.length) * 10) / 10
      : 0;

  return { month: monthYYYYMM, rows, classAverage };
}

function csvCell(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportMonthlyReportCsv(cls: Classroom, report: MonthlyReport): string {
  const header = ["Class", "Month", "Roll No", "Student Name", "Present", "Late", "Absent", "Total Marked", "Attendance %"];
  const rows = report.rows.map((r) =>
    [
      cls.name,
      report.month,
      r.student.rollNo,
      r.student.name,
      r.present,
      r.late,
      r.absent,
      r.totalMarked,
      `${r.percentage.toFixed(1)}%`,
    ]
      .map(csvCell)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}
