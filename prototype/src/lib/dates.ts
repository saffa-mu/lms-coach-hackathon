import { addDays, differenceInCalendarDays, format, startOfWeek } from "date-fns";
import { DEMO_TIME, DEMO_TODAY } from "@/data/clock";

/** Parse "YYYY-MM-DD" as a local-midnight Date (timezone-safe for display). */
export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Format a Date back to "YYYY-MM-DD". */
export function toDay(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function isValidDay(day: string | null | undefined): day is string {
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const d = parseDay(day);
  return !Number.isNaN(d.getTime()) && toDay(d) === day;
}

/** Monday of the week containing `day`. */
export function weekStart(day: string): string {
  return toDay(startOfWeek(parseDay(day), { weekStartsOn: 1 }));
}

export function shiftDay(day: string, n: number): string {
  return toDay(addDays(parseDay(day), n));
}

export function daysBetween(from: string, to: string): number {
  return differenceInCalendarDays(parseDay(to), parseDay(from));
}

/** "HH:mm" -> minutes since midnight */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** "14:15" -> "2:15 PM" */
export function fmtTime(hhmm: string): string {
  const mins = toMinutes(hhmm);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

/** "2026-12-08" -> "8 Dec" */
export function fmtDay(day: string): string {
  return format(parseDay(day), "d MMM");
}

/** "2026-12-08" -> "Tue 8 Dec" */
export function fmtDayLong(day: string): string {
  return format(parseDay(day), "EEE d MMM");
}

/** Week range label like Coach: "Dec 14 – Dec 20" */
export function fmtWeekRange(start: string): string {
  const s = parseDay(start);
  const e = addDays(s, 6);
  return `${format(s, "MMM d")} – ${format(e, "MMM d")}`;
}

/** Short range for status lines: "14–20 Dec" */
export function fmtWeekShort(start: string): string {
  const s = parseDay(start);
  const e = addDays(s, 6);
  if (s.getMonth() === e.getMonth()) return `${format(s, "d")}–${format(e, "d MMM")}`;
  return `${format(s, "d MMM")} – ${format(e, "d MMM")}`;
}

export const nowMinutes = () => toMinutes(DEMO_TIME);
export const today = () => DEMO_TODAY;

/**
 * Human due label relative to the demo clock.
 * due: "YYYY-MM-DD" (+ optional time "HH:mm").
 */
export function dueLabel(dueDay: string, dueTime = "23:59"): string {
  const diff = daysBetween(DEMO_TODAY, dueDay);
  const t = fmtTime(dueTime);
  if (diff === 0) return `Due tonight · ${t}`;
  if (diff === 1) return `Due tomorrow · ${t}`;
  if (diff > 1 && diff < 7) return `Due ${format(parseDay(dueDay), "EEE d MMM")} · ${t}`;
  if (diff >= 7) return `Due ${fmtDay(dueDay)}`;
  const late = -diff;
  return late === 1 ? "Overdue · 1 day" : `Overdue · ${late} days`;
}
