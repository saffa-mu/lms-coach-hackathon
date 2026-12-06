"use client";

import { format } from "date-fns";
import { DEMO_TODAY } from "@/data/clock";
import type { CalEvent } from "@/data/sessions";
import { parseDay, shiftDay, weekStart } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { monthStart, rangeOf } from "@/components/calendar/model";
import { EventChip, type EventActions } from "@/components/calendar/parts";

const DOW = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

/** Coach month view: chips per day (2 visible), "+N more" opens that day. */
export function MonthGrid({
  date,
  events,
  actions,
  onShowDay,
  maxChips = 2,
  maxHeight,
}: {
  date: string;
  events: CalEvent[];
  actions: EventActions;
  onShowDay: (day: string) => void;
  maxChips?: number;
  maxHeight?: number | string;
}) {
  const [first, last] = rangeOf("month", date);
  const gridStart = weekStart(first);
  const weeks: string[][] = [];
  for (let w = gridStart; w <= last; w = shiftDay(w, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => shiftDay(w, i)));
  }
  const month = monthStart(date).slice(0, 7);
  const byDay = (d: string) =>
    events.filter((e) => e.date === d).sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id));

  return (
    <div className="overflow-hidden rounded-xl border-[0.8px] border-line-1 bg-card">
      <div className="overflow-auto overscroll-contain" style={{ maxHeight }} role="region" aria-label="Month calendar" tabIndex={0}>
        <div className="min-w-[720px]">
          <div className="sticky top-0 z-10 grid grid-cols-7 border-b-[0.8px] border-line-1 bg-card">
            {DOW.map((d, i) => (
              <div key={d} className={cn("py-3 text-center text-xs font-medium text-text-3", i > 0 && "border-l-[0.8px] border-line-1")}>
                {d}
              </div>
            ))}
          </div>
          {weeks.map((week) => (
            <div key={week[0]} className="grid grid-cols-7 border-b-[0.8px] border-line-1 last:border-b-0">
              {week.map((d, i) => {
                const inMonth = d.startsWith(month);
                const isToday = d === DEMO_TODAY;
                const list = inMonth ? byDay(d) : [];
                const more = list.length - maxChips;
                return (
                  <div
                    key={d}
                    data-testid={`month-cell-${d}`}
                    className={cn(
                      "flex min-h-[104px] min-w-0 flex-col gap-1 p-1.5",
                      i > 0 && "border-l-[0.8px] border-line-1",
                      isToday && "bg-today-col",
                    )}
                  >
                    <span
                      className={cn(
                        "mb-0.5 text-center text-xs",
                        isToday ? "font-semibold text-accent" : inMonth ? "text-text-3" : "text-text-6",
                      )}
                    >
                      <span className="sr-only">{isToday ? "Today, " : ""}</span>
                      {format(parseDay(d), "d")}
                    </span>
                    {list.slice(0, maxChips).map((ev) => (
                      <EventChip key={ev.id} ev={ev} actions={actions} />
                    ))}
                    {more > 0 && (
                      <button
                        type="button"
                        onClick={() => onShowDay(d)}
                        className="w-fit rounded px-1 text-left text-[11px] text-text-5 hover:text-accent"
                        aria-label={`${more} more on ${format(parseDay(d), "EEE d MMM")}: open day view`}
                      >
                        +{more} more
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
