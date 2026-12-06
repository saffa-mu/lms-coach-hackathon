"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  ListFilter,
  Maximize2,
  Minimize2,
  Palmtree,
  Presentation,
  type LucideIcon,
} from "lucide-react";
import { DEMO_TODAY } from "@/data/clock";
import type { CalEvent } from "@/data/sessions";
import { courseByCode } from "@/data/courses";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/controls";
import { SoftTag } from "@/components/ui/chips";
import { JudgePin } from "@/components/shell/JudgePin";
import { fmtDayLong, shiftDay } from "@/lib/dates";
import { cn } from "@/lib/cn";
import {
  applyFilter,
  countKinds,
  eventHref,
  eventsInRange,
  goToday,
  inRange,
  rangeLabel,
  rangeOf,
  shiftPeriod,
  shortLabel,
  switchView,
  timeRange,
  type CalFilter,
  type ScheduleState,
} from "@/components/calendar/model";
import { CalFilterChip, ViewSwitch, type EventActions } from "@/components/calendar/parts";
import { DayView, WeekGrid } from "@/components/calendar/WeekGrid";
import { MonthGrid } from "@/components/calendar/MonthGrid";

const CHIPS: { value: CalFilter; label: string; icon?: LucideIcon; kind?: CalEvent["kind"] }[] = [
  { value: "all", label: "All" },
  { value: "sessions", label: "Sessions", icon: Presentation, kind: "session" },
  { value: "events", label: "Events", icon: CalendarCheck2, kind: "event" },
  { value: "assessments", label: "Assessments", icon: FileText, kind: "assessment" },
  { value: "holidays", label: "Holidays", icon: Palmtree, kind: "holiday" },
];

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

/**
 * The schedule UI shared by the /schedule page and the dashboard card.
 * State lives outside (URL on the page, local state on the card).
 */
export function ScheduleSurface({
  variant,
  value,
  onChange,
  fromHref,
  keyboard = false,
  pins = false,
}: {
  variant: "page" | "card";
  value: ScheduleState;
  onChange: (next: ScheduleState) => void;
  /** where course pages should send the student back to (null = no breadcrumb) */
  fromHref: string | null;
  keyboard?: boolean;
  pins?: boolean;
}) {
  const page = variant === "page";
  const [showFilters, setShowFilters] = useState(true);
  const [tall, setTall] = useState(false);
  const [detail, setDetail] = useState<CalEvent | null>(null);

  const range = rangeOf(value.view, value.date);
  const rangeStart = range[0];
  const inView = eventsInRange(range);
  const counts = countKinds(inView);
  const shown = applyFilter(inView, value.filter);
  const todayVisible = inRange(DEMO_TODAY, range);

  const prev = useCallback(() => onChange(shiftPeriod(value, -1)), [onChange, value]);
  const next = useCallback(() => onChange(shiftPeriod(value, 1)), [onChange, value]);
  const today = useCallback(() => onChange(goToday(value)), [onChange, value]);
  const closeDetail = useCallback(() => setDetail(null), []);

  // ← / → change the period, T jumps to today (Nielsen #7).
  useEffect(() => {
    if (!keyboard) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "t" || e.key === "T") {
        today();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keyboard, prev, next, today]);

  const actions: EventActions = useMemo(
    () => ({ hrefFor: (ev) => eventHref(ev, fromHref), onOpen: setDetail }),
    [fromHref],
  );

  const gridHeight = page ? (tall ? "calc(100vh - 220px)" : 600) : 340;
  const rangeText = rangeLabel(value.view, value.date);
  const chipsId = `${variant}-schedule-filters`;
  const TitleTag = page ? "h1" : "h2";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <TitleTag className={cn("flex items-center gap-2 font-medium text-text-1", page ? "text-lg" : "text-base")}>
          {!page && <CalendarDays size={18} strokeWidth={1.5} className="text-text-4" aria-hidden />}
          Schedule
        </TitleTag>

        {page && (
          <Button size="sm" onClick={today} data-testid="schedule-today" aria-keyshortcuts="T" title="Jump to today (T)">
            Today
          </Button>
        )}

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-[30px] border-[0.8px] border-line-4 p-1">
            <RoundBtn label={`Previous ${value.view}`} onClick={prev} testId={page ? "schedule-prev" : undefined} icon={ChevronLeft} />
            <span
              data-testid={page ? "schedule-range" : undefined}
              aria-live="polite"
              className="min-w-[104px] text-center text-xs text-text-2"
            >
              {rangeText}
            </span>
            <RoundBtn label={`Next ${value.view}`} onClick={next} testId={page ? "schedule-next" : undefined} icon={ChevronRight} />
          </div>
          {pins && <JudgePin id="calendar-url" className="-right-3 -top-3" align="center" />}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
            aria-controls={chipsId}
            aria-label={showFilters ? "Hide filters" : "Show filters"}
            className="inline-flex h-8 items-center gap-0.5 rounded-lg px-2 text-accent hover:bg-chip"
          >
            <ListFilter size={16} strokeWidth={1.5} aria-hidden />
            <ChevronDown size={12} strokeWidth={1.5} aria-hidden className={cn("transition-transform", showFilters && "rotate-180")} />
          </button>
          <ViewSwitch value={value.view} onChange={(v) => onChange(switchView(value, v))} />
          {page ? (
            <button
              type="button"
              onClick={() => setTall((t) => !t)}
              aria-pressed={tall}
              aria-label={tall ? "Shrink calendar" : "Expand calendar"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-4 hover:bg-chip hover:text-text-1"
            >
              {tall ? <Minimize2 size={16} strokeWidth={1.5} /> : <Maximize2 size={16} strokeWidth={1.5} />}
            </button>
          ) : (
            <Link
              href="/schedule"
              aria-label="Open full schedule"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-4 hover:bg-chip hover:text-text-1"
            >
              <Maximize2 size={16} strokeWidth={1.5} aria-hidden />
            </Link>
          )}
        </div>
      </div>

      {/* Filter chips with counts for the visible range */}
      {showFilters && (
        <div id={chipsId} role="group" aria-label="Filter events" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-0.5">
          {CHIPS.map((c) => (
            <CalFilterChip
              key={c.value}
              active={value.filter === c.value}
              icon={c.icon}
              testId={page ? `filter-${c.value}` : `card-filter-${c.value}`}
              onClick={() => onChange({ ...value, filter: c.value })}
            >
              {c.label}
              {c.kind ? ` (${counts[c.kind]})` : ""}
            </CalFilterChip>
          ))}
        </div>
      )}

      {/* Status line (Nielsen #1) */}
      {page && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-5">
          <p data-testid="viewing-status" aria-live="polite" className="text-text-3">
            Viewing {shortLabel(value.view, value.date)}
            {value.filter !== "all" && <> · {CHIPS.find((c) => c.value === value.filter)?.label.toLowerCase()} only</>}
            {shown.length === 0 && <> · nothing here</>}
          </p>
          {!todayVisible && (
            <button type="button" onClick={today} className="rounded text-accent underline-offset-2 hover:underline">
              Jump to today
            </button>
          )}
          <span className="hidden md:inline">
            <kbd className="rounded border-[0.8px] border-line-3 px-1">←</kbd> <kbd className="rounded border-[0.8px] border-line-3 px-1">→</kbd> change{" "}
            {value.view} · <kbd className="rounded border-[0.8px] border-line-3 px-1">T</kbd> today
          </span>
        </div>
      )}

      {/* Calendar */}
      <div className="relative">
        {pins && <JudgePin id="overlaps" className="-right-2 -top-2" align="end" />}
        {value.view === "week" && (
          <WeekGrid
            days={Array.from({ length: 7 }, (_, i) => shiftDay(rangeStart, i))}
            events={shown}
            actions={actions}
            maxHeight={gridHeight}
            minColWidth={page ? 110 : 96}
            hourHeight={page ? 56 : 52}
          />
        )}
        {value.view === "day" && <DayView day={value.date} events={shown} actions={actions} maxHeight={gridHeight} />}
        {value.view === "month" && (
          <MonthGrid
            date={value.date}
            events={shown}
            actions={actions}
            maxHeight={page ? (tall ? "calc(100vh - 220px)" : undefined) : 380}
            onShowDay={(d) => onChange({ ...value, view: "day", date: d })}
          />
        )}
      </div>

      <EventDialog ev={detail} onClose={closeDetail} />
    </div>
  );
}

function RoundBtn({ label, onClick, testId, icon: Icon }: { label: string; onClick: () => void; testId?: string; icon: LucideIcon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      data-testid={testId}
      className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-chip text-text-2 hover:bg-line-3 hover:text-text-1"
    >
      <Icon size={16} strokeWidth={1.5} aria-hidden />
    </button>
  );
}

/** Details for events that have no course page (club events, talks, holidays). */
function EventDialog({ ev, onClose }: { ev: CalEvent | null; onClose: () => void }) {
  const course = ev?.courseCode ? courseByCode(ev.courseCode) : undefined;
  return (
    <Dialog
      open={!!ev}
      onClose={onClose}
      title={ev?.title ?? ""}
      description={ev?.subtitle}
      footer={
        <Button variant="primary" onClick={onClose}>
          Close details
        </Button>
      }
    >
      {ev && (
        <dl data-testid="event-details" className="grid grid-cols-[88px_1fr] gap-x-3 gap-y-2 text-sm">
          <dt className="text-text-5">When</dt>
          <dd className="text-text-2">
            {fmtDayLong(ev.date)} · {timeRange(ev)}
          </dd>
          {ev.room && (
            <>
              <dt className="text-text-5">Where</dt>
              <dd className="text-text-2">{ev.room}</dd>
            </>
          )}
          <dt className="text-text-5">Type</dt>
          <dd className="capitalize text-text-2">{ev.kind}</dd>
          {course && (
            <>
              <dt className="text-text-5">Course</dt>
              <dd className="text-text-2">{course.name}</dd>
            </>
          )}
          {ev.weightTag && (
            <>
              <dt className="text-text-5">Counts</dt>
              <dd>
                <SoftTag>{ev.weightTag}</SoftTag>
              </dd>
            </>
          )}
        </dl>
      )}
    </Dialog>
  );
}
