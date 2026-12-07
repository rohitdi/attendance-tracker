import { describe, expect, it } from "vitest";
import { parseStore, serializeStore } from "../src/lib/storage";
import { AttendanceStore } from "../src/lib/attendance";

const sample: AttendanceStore = {
  classes: [
    { id: "c1", name: "CS-101", students: [{ id: "s1", rollNo: "01", name: "Asha" }] },
  ],
  records: { c1: { "2026-12-01": { s1: "present" } } },
};

describe("storage backup helpers", () => {
  it("round-trips a store through serialize/parse", () => {
    const parsed = parseStore(serializeStore(sample));
    expect(parsed).toEqual(sample);
  });

  it("rejects invalid JSON", () => {
    expect(() => parseStore("not json")).toThrow();
  });

  it("rejects a store missing required shape", () => {
    expect(() => parseStore("{}")).toThrow("Invalid backup file");
    expect(() => parseStore('{"classes": "nope", "records": {}}')).toThrow("Invalid backup file");
  });
});
