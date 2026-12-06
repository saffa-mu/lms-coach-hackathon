import { addMonths, endOfMonth, format } from "date-fns";
import { DEMO_TODAY } from "@/data/clock";
import { EVENTS, type CalEvent, type EventKind } from "@/data/sessions";
import { fmtDayLong, fmtWeekRange, fmtWeekShort, isValidDay, parseDay, shiftDay, toDay, toMinutes, weekStart } from "@/lib/dates";

/* ------------------------------------------------------------------ */
/* Schedule state: view + anchor date + filter. The URL holds it.      */
/* ------------------------------------------------------------------ */

export type CalView = "day" | "week" | "month";
export type CalFilter = "all" | "sessions" | "events" | "assessments" | "holidays";
export type ScheduleState = { view: CalView; date: string; filter: CalFilter };

export const VIEWS: CalView[] = ["day", "week", "month"];
export const FILTERS: CalFilter[] = ["all", "sessions", "events", "assessments", "holidays"];
export const SCHEDULE_KEY = "coach-today:schedule";

export const FILTER_KIND: Record<Exclude<CalFilter, "all">, EventKind> = {
  sessions: "session",
  events: "event",
  assessments: "assessment",
  holidays: "holiday",
};

/** 3px left border colour per event kind (BUILD_PROMPT §4 Calendar). */
export const KIND_COLOR: Record<EventKind, string> = {
  session: "var(--accent)",
  event: "var(--success)",
  assessment: "var(--type-metrics)",
  holiday: "var(--line-6)",
};

export const isView = (v: unknown): v is CalView => typeof v === "string" && (VIEWS as string[]).includes(v);
export const isFilter = (v: unknown): v is CalFilter => typeof v === "string" && (FILTERS as string[]).includes(v);

export const monthStart = (day: string) => `${day.slice(0, 8)}01`;

/** Week view anchors on Monday, month view on the 1st, day view on the day itself. */
export function normalizeDate(view: CalView, date: string): string {
  if (view === "week") return weekStart(date);
  if (view === "month") return monthStart(date);
  return date;
}

export const DEFAULT_SCHEDULE: ScheduleState = { view: "week", date: weekStart(DEMO_TODAY), filter: "all" };

/** Inclusive [first, last] day covered by the view. */
export function rangeOf(view: CalView, date: string): [string, string] {
  if (view === "day") return [date, date];
  if (view === "week") {
    const s = weekStart(date);
    return [s, shiftDay(s, 6)];
  }
  const s = monthStart(date);
  return [s, toDay(endOfMonth(parseDay(s)))];
}

export const inRange = (day: string, [s, e]: [string, string]) => day >= s && day <= e;

export function shiftPeriod(s: ScheduleState, dir: 1 | -1): ScheduleState {
  const d = normalizeDate(s.view, s.date);
  if (s.view === "day") return { ...s, date: shiftDay(d, dir) };
  if (s.view === "week") return { ...s, date: shiftDay(d, 7 * dir) };
  return { ...s, date: toDay(addMonths(parseDay(d), dir)) };
}

export function goToday(s: ScheduleState): ScheduleState {
  return { ...s, date: normalizeDate(s.view, DEMO_TODAY) };
}

/** Switching view keeps today in sight if the current range contains it, else the range start. */
export function switchView(s: ScheduleState, view: CalView): ScheduleState {
  const range = rangeOf(s.view, s.date);
  const anchor = inRange(DEMO_TODAY, range) ? DEMO_TODAY : range[0];
  return { ...s, view, date: normalizeDate(view, anchor) };
}

/** Pill text: "Dec 14 – Dec 20" · "December 2026" · "Tue 8 Dec". */
export function rangeLabel(view: CalView, date: string): string {
  if (view === "week") return fmtWeekRange(weekStart(date));
  if (view === "month") return format(parseDay(monthStart(date)), "MMMM yyyy");
  return fmtDayLong(date);
}

/** Status / breadcrumb text: "14–20 Dec" · "December 2026" · "Tue 8 Dec". */
export function shortLabel(view: CalView, date: string): string {
  if (view === "week") return fmtWeekShort(weekStart(date));
  if (view === "month") return format(parseDay(monthStart(date)), "MMMM yyyy");
  return fmtDayLong(date);
}

/* ------------------------------------------------------------------ */
/* URL + sessionStorage                                                */
/* ------------------------------------------------------------------ */

type ParamReader = { get(name: string): string | null };

export function parseSaved(raw: string | null): Partial<ScheduleState> | null {
  if (!raw) return null;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    const out: Partial<ScheduleState> = {};
    if (isView(o.view)) out.view = o.view;
    if (typeof o.date === "string" && isValidDay(o.date)) out.date = o.date;
    if (isFilter(o.filter)) out.filter = o.filter;
    return out;
  } catch {
    return null;
  }
}

/** Each field: valid URL value → saved value → default. Date is normalized for the view. */
export function resolveSchedule(params: ParamReader, saved: Partial<ScheduleState> | null): ScheduleState {
  const v = params.get("view");
  const d = params.get("date");
  const f = params.get("filter");
  const view = isView(v) ? v : (saved?.view ?? DEFAULT_SCHEDULE.view);
  const date = isValidDay(d) ? d : (saved?.date ?? DEMO_TODAY);
  const filter = isFilter(f) ? f : (saved?.filter ?? DEFAULT_SCHEDULE.filter);
  return { view, date: normalizeDate(view, date), filter };
}

export const scheduleQuery = (s: ScheduleState) => `view=${s.view}&date=${s.date}&filter=${s.filter}`;
export const scheduleHref = (s: ScheduleState) => `/schedule?${scheduleQuery(s)}`;

/** Only same-app schedule paths are trusted as a "from" target. */
export function isScheduleFrom(from: string | null | undefined): from is string {
  return !!from && /^\/schedule(\?|$)/.test(from);
}

/** "Week of 14–20 Dec" / "December 2026" / "Tue 8 Dec" for a /schedule?... URL, or null. */
export function describeScheduleHref(from: string): string | null {
  try {
    const u = new URL(from, "http://local");
    const view = u.searchParams.get("view");
    const date = u.searchParams.get("date");
    if (!isView(view) || !isValidDay(date)) return null;
    if (view === "week") return `Week of ${shortLabel("week", date)}`;
    return shortLabel(view, date);
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export const eventsInRange = (range: [string, string]) => EVENTS.filter((e) => inRange(e.date, range));

export function applyFilter(events: CalEvent[], filter: CalFilter): CalEvent[] {
  if (filter === "all") return events;
  const kind = FILTER_KIND[filter];
  return events.filter((e) => e.kind === kind);
}

export function countKinds(events: CalEvent[]): Record<EventKind, number> {
  const c: Record<EventKind, number> = { session: 0, event: 0, assessment: 0, holiday: 0 };
  for (const e of events) c[e.kind] += 1;
  return c;
}

/** Course page link for sessions/assessments that belong to a course; null otherwise. */
export function eventHref(ev: CalEvent, from: string | null): string | null {
  if (!ev.courseCode || (ev.kind !== "session" && ev.kind !== "assessment")) return null;
  return `/courses/${ev.courseCode}${from ? `?from=${encodeURIComponent(from)}` : ""}`;
}

export const timeRange = (ev: CalEvent) => `${fmtTimeShort(ev.start)} – ${fmtTimeShort(ev.end)}`;

/** "14:15" -> "2:15 PM" */
function fmtTimeShort(hhmm: string): string {
  const mins = toMinutes(hhmm);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

/** Spoken/tooltip description of an event. */
export function describeEvent(ev: CalEvent): string {
  return [
    ev.title,
    ev.subtitle,
    `${fmtDayLong(ev.date)}, ${timeRange(ev)}`,
    ev.room,
    ev.weightTag ? `Counts: ${ev.weightTag}` : undefined,
  ]
    .filter(Boolean)
    .join(" · ");
}

/* ------------------------------------------------------------------ */
/* Overlap layout                                                      */
/* ------------------------------------------------------------------ */

export type Placed = { ev: CalEvent; col: number };
export type Cluster = { items: Placed[]; cols: number; start: number; end: number };

/**
 * Groups events that overlap (transitively) into clusters and gives each event a column.
 * Every event in a cluster gets the same width (1 / cols), so overlaps sit side by side.
 */
export function layoutOverlaps(events: CalEvent[]): Cluster[] {
  const sorted = [...events].sort(
    (a, b) => toMinutes(a.start) - toMinutes(b.start) || toMinutes(b.end) - toMinutes(a.end) || a.id.localeCompare(b.id),
  );
  const clusters: Cluster[] = [];
  let cur: Cluster | null = null;
  let colEnds: number[] = [];

  for (const ev of sorted) {
    const s = toMinutes(ev.start);
    const e = Math.max(toMinutes(ev.end), s + 1);
    if (!cur || s >= cur.end) {
      cur = { items: [], cols: 0, start: s, end: e };
      clusters.push(cur);
      colEnds = [];
    }
    let col = colEnds.findIndex((end) => end <= s);
    if (col === -1) {
      col = colEnds.length;
      colEnds.push(e);
    } else {
      colEnds[col] = e;
    }
    cur.items.push({ ev, col });
    cur.end = Math.max(cur.end, e);
    cur.cols = Math.max(cur.cols, colEnds.length);
  }
  return clusters;
}

export const MAX_VISIBLE_COLS = 3;
