import { describe, expect, it } from "vitest";
import {
  addClass,
  addStudent,
  AttendanceStore,
  computeMonthlyReport,
  exportMonthlyReportCsv,
  markAllPresent,
  markStatus,
  removeStudent,
} from "../src/lib/attendance";

describe("attendance-tracker", () => {
  const emptyStore: AttendanceStore = { classes: [], records: {} };

  it("adds classes and students, marks daily attendance, and removes students", () => {
    let store = addClass(emptyStore, "CS-101", "c1");
    store = addStudent(store, "c1", "01", "Asha", "s1");
    store = addStudent(store, "c1", "02", "Rohan", "s2");
    expect(store.classes[0].students).toHaveLength(2);

    store = markAllPresent(store, "c1", "2026-12-01");
    expect(store.records.c1["2026-12-01"]).toEqual({ s1: "present", s2: "present" });

    store = markStatus(store, "c1", "2026-12-01", "s2", "absent");
    expect(store.records.c1["2026-12-01"].s2).toBe("absent");

    store = removeStudent(store, "c1", "s2");
    expect(store.classes[0].students.map((s) => s.id)).toEqual(["s1"]);
  });

  it("computes monthly percentages, low-attendance flags, and class average", () => {
    let store = addClass(emptyStore, "Math", "m1");
    store = addStudent(store, "m1", "01", "Asha", "s1");
    store = addStudent(store, "m1", "02", "Meera", "s2");

    // 4 days in 2026-12, plus 1 day in another month that must be ignored
    store = markStatus(store, "m1", "2026-12-01", "s1", "present");
    store = markStatus(store, "m1", "2026-12-02", "s1", "late");
    store = markStatus(store, "m1", "2026-12-03", "s1", "present");
    store = markStatus(store, "m1", "2026-12-04", "s1", "present"); // 100%

    store = markStatus(store, "m1", "2026-12-01", "s2", "absent");
    store = markStatus(store, "m1", "2026-12-02", "s2", "absent");
    store = markStatus(store, "m1", "2026-12-03", "s2", "present");
    store = markStatus(store, "m1", "2026-12-04", "s2", "absent"); // 25% -> lowAttendance

    store = markStatus(store, "m1", "2026-11-30", "s2", "present"); // different month

    const report = computeMonthlyReport(store.classes[0], store.records, "2026-12");
    expect(report.rows[0].percentage).toBe(100);
    expect(report.rows[0].lowAttendance).toBe(false);
    expect(report.rows[1].absent).toBe(3);
    expect(report.rows[1].percentage).toBe(25);
    expect(report.rows[1].lowAttendance).toBe(true);
    expect(report.classAverage).toBe(62.5);
  });

  it("honours a custom low-attendance threshold", () => {
    let store = addClass(emptyStore, "Bio", "b1");
    store = addStudent(store, "b1", "01", "Asha", "s1");
    store = markStatus(store, "b1", "2026-12-01", "s1", "present");
    store = markStatus(store, "b1", "2026-12-02", "s1", "absent");
    store = markStatus(store, "b1", "2026-12-03", "s1", "absent");
    store = markStatus(store, "b1", "2026-12-04", "s1", "absent");
    const low = computeMonthlyReport(store.classes[0], store.records, "2026-12", 30);
    expect(low.rows[0].lowAttendance).toBe(true);
    const high = computeMonthlyReport(store.classes[0], store.records, "2026-12", 20);
    expect(high.rows[0].lowAttendance).toBe(false);
  });

  it("exports monthly report to properly escaped CSV", () => {
    let store = addClass(emptyStore, 'Class "A", Morning', "c1");
    store = addStudent(store, "c1", "01", "Asha, K", "s1");
    store = markStatus(store, "c1", "2026-12-05", "s1", "present");

    const report = computeMonthlyReport(store.classes[0], store.records, "2026-12");
    const csv = exportMonthlyReportCsv(store.classes[0], report);
    expect(csv).toContain('"Class ""A"", Morning"');
    expect(csv).toContain('"Asha, K"');
    expect(csv).toContain("100.0%");
  });

  it("validates empty class or student names", () => {
    expect(() => addClass(emptyStore, "   ")).toThrow("empty");
    const withCls = addClass(emptyStore, "Bio", "b1");
    expect(() => addStudent(withCls, "b1", "", "Name")).toThrow("required");
  });
});
