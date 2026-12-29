import type { AttendanceStore, Student } from "./attendance";

// Each roster line has exactly two fields. A quoted field can contain commas
// and uses two consecutive quotes for a literal quote.
function readRow(line: string, lineNumber: number): string[] {
  const match = /^("(?:[^"]|"")*"|[^",]*),("(?:[^"]|"")*"|[^",]*)$/.exec(line.trim());
  if (!match) throw new Error(`Line ${lineNumber}: expected two CSV fields (rollNo,name).`);
  return match.slice(1).map((field) =>
    (field.startsWith('"') ? field.slice(1, -1).replace(/""/g, '"') : field).trim(),
  );
}

export function importRosterCsv(store: AttendanceStore, classId: string, csv: string): AttendanceStore {
  const target = store.classes.find((c) => c.id === classId);
  if (!target) throw new Error("Select a class before importing students.");

  const [header, ...lines] = csv.split(/\r\n|\r|\n/);
  const [rollHeader, nameHeader] = readRow(header, 1);
  if (rollHeader !== "rollNo" || nameHeader !== "name") {
    throw new Error("The CSV header must be rollNo,name.");
  }

  const rolls = new Set(target.students.map((s) => s.rollNo));
  const added: Student[] = [];
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    const [rollNo, name] = readRow(line, i + 2);
    if (!rollNo || !name) throw new Error(`Line ${i + 2}: roll number and name are required.`);
    if (rolls.has(rollNo)) throw new Error(`Line ${i + 2}: duplicate roll number ${rollNo}.`);
    rolls.add(rollNo);
    added.push({ id: `stu-${crypto.randomUUID()}`, rollNo, name });
  });
  if (!added.length) throw new Error("The CSV contains no students.");

  return {
    ...store,
    classes: store.classes.map((c) => c === target ? { ...c, students: [...c.students, ...added] } : c),
  };
}
