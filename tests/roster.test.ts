import { describe, expect, it } from "vitest";
import { AttendanceStore, markStatus } from "../src/lib/attendance";
import { importRosterCsv } from "../src/lib/roster";

describe("importRosterCsv", () => {
  const original: AttendanceStore = {
    classes: [
      { id: "a", name: "A", students: [{ id: "s1", rollNo: "01", name: "Amal" }] },
      { id: "b", name: "B", students: [] },
    ],
    records: { a: { "2026-12-01": { s1: "present" } } },
  };

  it("appends to just the selected class and preserves existing marks", () => {
    const csv = '\uFEFFrollNo,name\r\n002,"Reed, Sam"\r\n\r\n"03","Jo ""JJ"" Lee"\r\n';
    const next = importRosterCsv(original, "a", csv);
    const [first, second, third] = next.classes[0].students;
    expect(first).toEqual(original.classes[0].students[0]);
    expect(second).toMatchObject({ rollNo: "002", name: "Reed, Sam" });
    expect(third).toMatchObject({ rollNo: "03", name: 'Jo "JJ" Lee' });
    expect(next.classes[1]).toBe(original.classes[1]);
    expect(next.records).toEqual(original.records);
    const marked = markStatus(next, "a", "2026-12-01", second.id, "late");
    expect(marked.records.a["2026-12-01"][third.id]).toBeUndefined();
    expect(marked.records.a["2026-12-01"].s1).toBe("present");
    expect(original.classes[0].students).toHaveLength(1);
  });

  it("allows the same roll in another class and trims the fields", () => {
    const next = importRosterCsv(original, "b", "rollNo,name\n 01 , Ana ");
    expect(next.classes[1].students[0]).toMatchObject({ rollNo: "01", name: "Ana" });
  });

  it.each(["01,Pat", "02,Pat", "03,", ",Noah", "03,T,V", '03,"Sam'])(
    "rejects invalid or duplicate entries without keeping earlier rows (%s)",
    (bad) => {
      expect(() => importRosterCsv(original, "a", "rollNo,name\n02,Jo\n" + bad)).toThrow(/line 3/i);
      expect(original.classes[0].students).toHaveLength(1);
    },
  );

  it("rejects a missing class, incorrect header or empty roster", () => {
    expect(() => importRosterCsv(original, "unknown", "rollNo,name\n02,Jo")).toThrow(/class/i);
    expect(() => importRosterCsv(original, "a", "name,rollNo\nJo,02")).toThrow(/rollNo,name/);
    expect(() => importRosterCsv(original, "a", "rollNo,name\n")).toThrow(/student/i);
  });
});
