import { AttendanceStore } from "./attendance";
import { SAMPLE_STORE } from "../data/sampleData";

const KEY = "attendance_tracker_store_v1";

export function loadStore(): AttendanceStore {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AttendanceStore) : SAMPLE_STORE;
  } catch {
    return SAMPLE_STORE;
  }
}

export function saveStore(store: AttendanceStore): void {
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function serializeStore(store: AttendanceStore): string {
  return JSON.stringify(store, null, 2);
}

export function parseStore(json: string): AttendanceStore {
  const data = JSON.parse(json) as unknown;
  if (
    typeof data !== "object" ||
    data === null ||
    !Array.isArray((data as AttendanceStore).classes) ||
    typeof (data as AttendanceStore).records !== "object" ||
    (data as AttendanceStore).records === null
  ) {
    throw new Error("Invalid backup file: expected an object with classes (array) and records (object).");
  }
  const store = data as AttendanceStore;
  for (const c of store.classes) {
    if (typeof c?.id !== "string" || typeof c?.name !== "string" || !Array.isArray(c?.students)) {
      throw new Error("Invalid backup file: malformed class entry.");
    }
  }
  return store;
}
