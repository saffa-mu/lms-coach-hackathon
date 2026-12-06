/**
 * Demo clock. Every "today", "next class" and "due" label uses this, never the real clock,
 * so the prototype tells the same story on any day and in any timezone.
 * All dates are naive local (IST) values: "YYYY-MM-DD" and "HH:mm".
 */
export const DEMO_TODAY = "2026-12-08"; // Tuesday
export const DEMO_TIME = "08:40";
export const DEMO_NOW_ISO = "2026-12-08T08:40:00+05:30";
export const DEMO_LABEL = "Demo time: Tue 8 Dec, 8:40 AM";
export const CURRENT_TERM = "Term 3";

export const STUDENT = {
  firstName: "Aarav",
  fullName: "Aarav Sharma",
  initials: "AS",
  programme: "PGP in Technology & Business Management",
  cohort: "cohort-7",
  term: "Term 3",
  section: "Section A",
  attendance: 100,
} as const;
