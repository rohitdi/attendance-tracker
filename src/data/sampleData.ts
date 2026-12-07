import { AttendanceStore } from "../lib/attendance";

export const SAMPLE_STORE: AttendanceStore = {
  classes: [
    {
      id: "cs101",
      name: "CS-101 Intro to Python",
      students: [
        { id: "s1", rollNo: "01", name: "Asha Kulkarni" },
        { id: "s2", rollNo: "02", name: "Rohan Patil" },
        { id: "s3", rollNo: "03", name: "Meera Joshi" },
        { id: "s4", rollNo: "04", name: "Vikram Desai" },
      ],
    },
    {
      id: "math202",
      name: "MATH-202 Linear Algebra",
      students: [
        { id: "s5", rollNo: "11", name: "Ananya Rao" },
        { id: "s6", rollNo: "12", name: "Karthik Hegde" },
      ],
    },
  ],
  records: {
    cs101: {
      "2026-12-01": { s1: "present", s2: "present", s3: "absent", s4: "late" },
      "2026-12-02": { s1: "present", s2: "absent", s3: "absent", s4: "present" },
      "2026-12-03": { s1: "present", s2: "present", s3: "absent", s4: "present" },
    },
  },
};
