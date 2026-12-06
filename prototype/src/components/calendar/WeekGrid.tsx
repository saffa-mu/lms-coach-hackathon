"use client";

import { useEffect, useRef } from "react";
import { format } from "date-fns";
import { Popover } from "@/components/ui/tooltip";
import { DEMO_TIME, DEMO_TODAY } from "@/data/clock";
import type { CalEvent } from "@/data/sessions";
import { fmtTime, parseDay, toMinutes } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { layoutOverlaps, MAX_VISIBLE_COLS, timeRange } from "@/components/calendar/model";
import { EventBlock, EventChip, type EventActions } from "@/components/calendar/parts";

const START_H = 7; // first row (scrolled past on load so the grid opens at ~8 AM)
const END_H = 21; // grid ends at 9 PM
const SCROLL_TO_H = 8;
const TIME_COL = 64;
const MORE_COL = 26; // width reserved for the "+N" chip when more than 3 events overlap

type Props = {
  days: string[];
  events: CalEvent[];
  actions: EventActions;
  hourHeight?: number;
  /** max height of the scroll area (px or CSS length) */
  maxHeight?: number | string;
  /** min width per day column before the canvas scrolls sideways */
  minColWidth?: number;
};

const hourLabel = (h: number) => format(new Date(2026, 0, 1, h), "hh:mm a");
const isAllDay = (e: CalEvent) => e.kind === "holiday";

/**
 * Coach-identical week grid: "GMT +5:30 h" time column, "MON 14" headers, All Day row,
 * hour rows, today's column tinted with the amber now-line. Overlaps sit side by side.
 */
export function WeekGrid({ days, events, actions, hourHeight = 56, maxHeight = 560, minColWidth = 104 }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const H = hourHeight;
  const hours = Array.from({ length: END_H - START_H }, (_, i) => START_H + i);
  const bodyHeight = hours.length * H;
  const nowTop = ((toMinutes(DEMO_TIME) - START_H * 60) / 60) * H;
  const showNow = days.includes(DEMO_TODAY) && nowTop >= 0 && nowTop <= bodyHeight;
  const cols = `${TIME_COL}px repeat(${days.length}, minmax(${minColWidth}px, 1fr))`;
  const minWidth = TIME_COL + days.length * minColWidth;

  // Open at ~8 AM (once per mount; changing week keeps the user's scroll position).
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = (SCROLL_TO_H - START_H) * H;
  }, [H]);

  const allDay = (day: string) => events.filter((e) => e.date === day && isAllDay(e));

  return (
    <div className="overflow-hidden rounded-xl border-[0.8px] border-line-1 bg-card">
      <div
        ref={scrollRef}
        className="overflow-auto overscroll-contain"
        style={{ maxHeight }}
        role="region"
        aria-label="Calendar grid"
        tabIndex={0}
      >
        <div style={{ minWidth }}>
          {/* Header row (sticky) */}
          <div className="sticky top-0 z-30 grid border-b-[0.8px] border-line-1 bg-card" style={{ gridTemplateColumns: cols }}>
            <div className="sticky left-0 z-10 flex items-center justify-center bg-card px-1 py-3 text-[11px] text-text-4">GMT +5:30 h</div>
            {days.map((d) => {
              const isToday = d === DEMO_TODAY;
              return (
                <div
                  key={d}
                  className={cn(
                    "border-l-[0.8px] border-line-1 py-3 text-center text-xs font-medium uppercase",
                    isToday ? "bg-today-col text-accent" : "text-text-3",
                  )}
                >
                  <span className="sr-only">{isToday ? "Today, " : ""}</span>
                  {format(parseDay(d), "EEE d")}
                </div>
              );
            })}
          </div>

          {/* All Day row (Coach always shows it) */}
          {(
            <div className="grid border-b-[0.8px] border-line-1" style={{ gridTemplateColumns: cols }}>
              <div className="sticky left-0 z-10 flex items-center justify-center bg-card py-2 text-[11px] text-text-4">All Day</div>
              {days.map((d) => (
                <div
                  key={d}
                  className={cn("flex min-h-[34px] flex-col gap-1 border-l-[0.8px] border-line-1 p-1", d === DEMO_TODAY && "bg-today-col")}
                >
                  {allDay(d).map((ev) => (
                    <EventChip key={ev.id} ev={ev} actions={actions} tooltipSide="bottom" />
                  ))}
                </div>
              ))}
            </div>
          )}

          {/* Body */}
          <div className="relative grid" style={{ gridTemplateColumns: cols, height: bodyHeight }}>
            {/* time column */}
            <div className="sticky left-0 z-20 bg-card">
              {hours.map((h, i) => (
                <span
                  key={h}
                  className="absolute left-0 w-[64px] text-center text-[11px] leading-none text-text-4"
                  style={{ top: i * H + 6 }}
                >
                  {hourLabel(h)}
                </span>
              ))}
              {showNow && (
                <span
                  className="absolute left-1 z-10 -translate-y-1/2 rounded-full bg-accent px-1.5 py-[3px] text-[10px] font-semibold leading-none text-black"
                  style={{ top: nowTop }}
                  aria-label={`Now, ${fmtTime(DEMO_TIME)}`}
                >
                  {fmtTime(DEMO_TIME)}
                </span>
              )}
            </div>

            {days.map((d) => (
              <DayColumn
                key={d}
                day={d}
                events={events.filter((e) => e.date === d && !isAllDay(e))}
                actions={actions}
                H={H}
                hours={hours.length}
                nowTop={showNow && d === DEMO_TODAY ? nowTop : null}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DayColumn({
  day,
  events,
  actions,
  H,
  hours,
  nowTop,
}: {
  day: string;
  events: CalEvent[];
  actions: EventActions;
  H: number;
  hours: number;
  nowTop: number | null;
}) {
  const clusters = layoutOverlaps(events);
  const minTop = START_H * 60;
  const maxBottom = END_H * 60;
  const y = (mins: number) => ((Math.min(Math.max(mins, minTop), maxBottom) - minTop) / 60) * H;

  return (
    <div className={cn("relative border-l-[0.8px] border-line-1", day === DEMO_TODAY && "bg-today-col")}>
      {Array.from({ length: hours }, (_, i) => (
        <div key={i} aria-hidden className="absolute inset-x-0 border-t-[0.8px] border-line-1" style={{ top: i * H }} />
      ))}

      {clusters.map((c, ci) => {
        const overflow = c.cols > MAX_VISIBLE_COLS;
        const shown = overflow ? c.items.filter((p) => p.col < MAX_VISIBLE_COLS) : c.items;
        const hidden = overflow ? c.items.filter((p) => p.col >= MAX_VISIBLE_COLS) : [];
        const n = overflow ? MAX_VISIBLE_COLS : c.cols;
        const area = overflow ? `(100% - ${MORE_COL}px)` : "100%";
        return (
          <div key={ci} className="contents">
            {shown.map(({ ev, col }) => {
              const top = y(toMinutes(ev.start));
              const height = Math.max(y(toMinutes(ev.end)) - top - 2, 26);
              return (
                <div
                  key={ev.id}
                  className="absolute z-[1] p-px focus-within:z-10 hover:z-10"
                  style={{
                    top,
                    height,
                    left: `calc(${area} * ${col} / ${n} + 2px)`,
                    width: `calc(${area} / ${n} - 4px)`,
                  }}
                >
                  <EventBlock ev={ev} actions={actions} heightPx={height} tooltipSide={top < 2 * H ? "bottom" : "top"} />
                </div>
              );
            })}
            {hidden.length > 0 && (
              <div className="absolute right-[2px] z-[2]" style={{ top: y(c.start), width: MORE_COL - 4 }}>
                <MoreChip events={hidden.map((p) => p.ev)} actions={actions} />
              </div>
            )}
          </div>
        );
      })}

      {nowTop !== null && (
        <div aria-hidden className="pointer-events-none absolute inset-x-0 z-[5]" style={{ top: nowTop }}>
          <div className="h-[2px] -translate-y-1/2 bg-accent" />
          <div className="absolute -left-1 top-0 h-2 w-2 -translate-y-1/2 rounded-full bg-accent" />
        </div>
      )}
    </div>
  );
}

/** "+N" chip for overlaps beyond 3 columns; lists the hidden events. */
function MoreChip({ events, actions }: { events: CalEvent[]; actions: EventActions }) {
  return (
    <Popover
      label={`${events.length} more overlapping events`}
      align="end"
      panelClassName="w-[280px] p-3"
      trigger={({ open, toggle, id }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
          aria-label={`${events.length} more overlapping ${events.length === 1 ? "event" : "events"}`}
          data-testid="cal-more"
          className="flex h-6 w-full items-center justify-center rounded-full border-[0.8px] border-line-4 bg-chip text-[10px] font-semibold text-text-2 hover:border-accent"
        >
          +{events.length}
        </button>
      )}
    >
      <ul className="space-y-2">
        {events.map((ev) => (
          <li key={ev.id}>
            <EventChip ev={ev} actions={actions} tooltipSide="bottom" />
            <p className="mt-1 pl-3 text-[11px] text-text-5">{timeRange(ev)}</p>
          </li>
        ))}
      </ul>
    </Popover>
  );
}

/** Day view: the same grid with a single column. */
export function DayView(props: Omit<Props, "days" | "minColWidth"> & { day: string }) {
  const { day, ...rest } = props;
  return <WeekGrid {...rest} days={[day]} minColWidth={240} />;
}
