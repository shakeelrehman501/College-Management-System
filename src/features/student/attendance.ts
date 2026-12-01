export type AttendanceRecord = {
  date: string;
  status: "present" | "absent";
  subjectId: { subjectName: string };
};
