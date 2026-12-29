import { FormEvent, useMemo, useRef, useState } from "react";
import { CheckCheck, Download, Plus, Trash2 } from "lucide-react";
import {
  addClass,
  addStudent,
  AttendanceStatus,
  AttendanceStore,
  computeMonthlyReport,
  exportMonthlyReportCsv,
  markAllPresent,
  markStatus,
  removeStudent,
} from "./lib/attendance";
import { importRosterCsv } from "./lib/roster";
import { loadStore, parseStore, saveStore, serializeStore } from "./lib/storage";

function RosterImport({ onImport }: { onImport: (text: string) => number }) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [reading, setReading] = useState(false);

  async function readFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = "";
    setMessage("");
    setReading(true);
    try {
      const text = await file.text();
      if (!input.current) return; // The user left the class while the file was loading.
      const count = onImport(text);
      setMessage(`Imported ${count} student${count === 1 ? "" : "s"}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not read the roster.");
    } finally {
      setReading(false);
    }
  }

  return (
    <div style={{ marginBottom: "1rem" }}>
      <button
        type="button"
        className="btn"
        aria-describedby="roster-format"
        disabled={reading}
        onClick={() => input.current?.click()}
      >
        Import CSV
      </button>{" "}
      <small id="roster-format">First row: <code>rollNo,name</code></small>
      <input ref={input} type="file" hidden accept=".csv,text/csv" onChange={readFile} />
      <div role="status" style={{ marginTop: "0.5rem" }}>{message}</div>
    </div>
  );
}

export default function App() {
  const [store, setStore] = useState<AttendanceStore>(loadStore);
  const currentStore = useRef(store);
  const [tab, setTab] = useState<"daily" | "report" | "classes">("daily");
  const [classId, setClassId] = useState(() => store.classes[0]?.id || "");
  const [date, setDate] = useState(() => "2026-12-06");
  const [month, setMonth] = useState(() => "2026-12");
  const [threshold, setThreshold] = useState(75);

  const [newClassName, setNewClassName] = useState("");
  const [newRoll, setNewRoll] = useState("");
  const [newStuName, setNewStuName] = useState("");

  function updateStore(next: AttendanceStore) {
    saveStore(next);
    currentStore.current = next;
    setStore(next);
  }

  const activeClass = store.classes.find((c) => c.id === classId) || store.classes[0];
  const dayRecords = (activeClass && store.records[activeClass.id]?.[date]) || {};
  const report = useMemo(
    () => (activeClass ? computeMonthlyReport(activeClass, store.records, month, threshold) : null),
    [activeClass, store.records, month, threshold],
  );

  function downloadCsv() {
    if (!activeClass || !report) return;
    const csv = exportMonthlyReportCsv(activeClass, report);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeClass.name.replace(/\s+/g, "_")}_${month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportBackup() {
    const blob = new Blob([serializeStore(store)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "attendance-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportBackup(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        const next = parseStore(text);
        updateStore(next);
        if (next.classes[0]) setClassId(next.classes[0].id);
      } catch (err) {
        alert(err instanceof Error ? err.message : "Invalid backup file.");
      }
    });
    e.target.value = "";
  }

  function handleAddClass(e: FormEvent) {
    e.preventDefault();
    if (!newClassName.trim()) return;
    const id = `cls-${Date.now()}`;
    updateStore(addClass(store, newClassName, id));
    setClassId(id);
    setNewClassName("");
  }

  function handleImportRoster(text: string) {
    if (!activeClass || currentStore.current !== store) {
      throw new Error("The register changed while loading. Select the file again.");
    }
    const next = importRosterCsv(store, activeClass.id, text);
    updateStore(next);
    return next.classes.find((c) => c.id === activeClass.id)!.students.length - activeClass.students.length;
  }

  function handleAddStudent(e: FormEvent) {
    e.preventDefault();
    if (!activeClass || !newRoll.trim() || !newStuName.trim()) return;
    updateStore(addStudent(store, activeClass.id, newRoll, newStuName));
    setNewRoll("");
    setNewStuName("");
  }

  return (
    <div className="wrap">
      <header>
        <div>
          <h1 style={{ margin: 0 }}>Attendance Tracker</h1>
          <small style={{ color: "#64748b" }}>Mobile-first class register · Saved locally</small>
        </div>
        <div className="tabs">
          <button className={`btn ${tab === "daily" ? "primary" : ""}`} onClick={() => setTab("daily")}>Daily</button>
          <button className={`btn ${tab === "report" ? "primary" : ""}`} onClick={() => setTab("report")}>Monthly Report</button>
          <button className={`btn ${tab === "classes" ? "primary" : ""}`} onClick={() => setTab("classes")}>Classes</button>
        </div>
      </header>

      <div className="card controls">
        <div>
          <label>Class</label>
          <select value={activeClass?.id || ""} onChange={(e) => setClassId(e.target.value)}>
            {store.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {tab === "daily" && (
          <>
            <div>
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <button
              className="btn primary"
              disabled={!activeClass || activeClass.students.length === 0}
              onClick={() => activeClass && updateStore(markAllPresent(store, activeClass.id, date))}
            >
              <CheckCheck size={16} /> Mark All Present
            </button>
          </>
        )}
        {tab === "report" && (
          <>
            <div>
              <label>Month</label>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
            </div>
            <div>
              <label>Low attendance below (%)</label>
              <input type="number" min={1} max={100} value={threshold} onChange={(e) => setThreshold(Number(e.target.value) || 0)} />
            </div>
            <button className="btn primary" onClick={downloadCsv} disabled={!report}>
              <Download size={16} /> Export CSV
            </button>
          </>
        )}
      </div>

      {tab === "daily" && activeClass && (
        <div className="card">
          {activeClass.students.length === 0 ? (
            <p style={{ color: "#64748b" }}>No students in this class yet. Add them in the Classes tab.</p>
          ) : (
            activeClass.students.map((s) => {
              const st = dayRecords[s.id];
              return (
                <div className="stu-row" key={s.id}>
                  <div>
                    <strong>{s.rollNo}. {s.name}</strong>
                  </div>
                  <div className="pill-group">
                    {(
                      [
                        ["present", "P"],
                        ["absent", "A"],
                        ["late", "L"],
                      ] as [AttendanceStatus, string][]
                    ).map(([code, label]) => (
                      <button
                        key={code}
                        className={`pill ${st === code ? code : ""}`}
                        onClick={() => updateStore(markStatus(store, activeClass.id, date, s.id, code))}
                        aria-label={`Mark ${s.name} ${code}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "report" && report && (
        <div className="card">
          <div style={{ marginBottom: "0.75rem" }}>
            Class Average: <strong>{report.classAverage.toFixed(1)}%</strong>
          </div>
          <table>
            <thead>
              <tr><th>Roll</th><th>Student</th><th>P</th><th>L</th><th>A</th><th>%</th></tr>
            </thead>
            <tbody>
              {report.rows.map((r) => (
                <tr key={r.student.id}>
                  <td>{r.student.rollNo}</td>
                  <td>{r.student.name}</td>
                  <td>{r.present}</td>
                  <td>{r.late}</td>
                  <td>{r.absent}</td>
                  <td className={r.lowAttendance ? "low" : ""}>
                    {r.totalMarked > 0 ? `${r.percentage.toFixed(1)}%` : "-"}
                    {r.lowAttendance && (" (<" + threshold + "%)")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "classes" && (
        <>
          <div className="card controls">
            <div>
              <label>Backup</label>
              <div>
                <button className="btn" onClick={handleExportBackup}>Export JSON</button>
                <label className="btn" style={{ cursor: "pointer", marginLeft: "0.5rem" }}>
                  Import JSON
                  <input type="file" accept="application/json,.json" style={{ display: "none" }} onChange={handleImportBackup} />
                </label>
              </div>
            </div>
          </div>
          <form className="card controls" onSubmit={handleAddClass}>
            <div>
              <label>New Class Name</label>
              <input value={newClassName} onChange={(e) => setNewClassName(e.target.value)} placeholder="e.g. PHY-101" />
            </div>
            <button className="btn primary"><Plus size={15} /> Add Class</button>
          </form>

          {activeClass && (
            <div className="card">
              <h3 style={{ marginTop: 0 }}>Students in {activeClass.name}</h3>
              <form className="controls" onSubmit={handleAddStudent} style={{ marginBottom: "1rem" }}>
                <div>
                  <label>Roll No</label>
                  <input value={newRoll} onChange={(e) => setNewRoll(e.target.value)} placeholder="05" />
                </div>
                <div>
                  <label>Name</label>
                  <input value={newStuName} onChange={(e) => setNewStuName(e.target.value)} placeholder="Student Name" />
                </div>
                <button className="btn primary"><Plus size={15} /> Add Student</button>
              </form>
              <RosterImport key={activeClass.id} onImport={handleImportRoster} />
              {activeClass.students.map((s) => (
                <div className="stu-row" key={s.id}>
                  <span>{s.rollNo}. {s.name}</span>
                  <button className="btn" onClick={() => updateStore(removeStudent(store, activeClass.id, s.id))}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
