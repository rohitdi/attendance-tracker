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
