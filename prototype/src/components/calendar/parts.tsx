"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { CalEvent } from "@/data/sessions";
import { SoftTag } from "@/components/ui/chips";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";
import { describeEvent, KIND_COLOR, timeRange, type CalView } from "@/components/calendar/model";

/** What the calendar does when an event is activated. */
export type EventActions = {
  /** Course page URL (with ?from=) or null when the event has no course. */
  hrefFor: (ev: CalEvent) => string | null;
  /** Opens the details dialog for events without a course page. */
  onOpen: (ev: CalEvent) => void;
};

/** Full details shown in the hover/focus tooltip. */
function TooltipBody({ ev }: { ev: CalEvent }) {
  return (
    <span className="block space-y-0.5">
      <span className="block font-medium text-text-1">{ev.title}</span>
      {ev.subtitle && <span className="block text-text-3">{ev.subtitle}</span>}
      <span className="block text-text-5">
        {timeRange(ev)}
        {ev.room ? ` · ${ev.room}` : ""}
      </span>
      {ev.weightTag && <span className="block text-accent">Counts: {ev.weightTag}</span>}
    </span>
  );
}

/** Link if the event has a course page, else a button that opens the details dialog. */
function EventTrigger({
  ev,
  actions,
  className,
  style,
  children,
}: {
  ev: CalEvent;
  actions: EventActions;
  className: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const href = actions.hrefFor(ev);
  const common = {
    "data-testid": `cal-event-${ev.id}`,
    "data-kind": ev.kind,
    "aria-label": describeEvent(ev),
    className,
    style,
  };
  if (href) {
    return (
      <Link href={href} {...common}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={() => actions.onOpen(ev)} {...common} aria-haspopup="dialog">
      {children}
    </button>
  );
}

/** Week/day grid event block: --event bg, radius 8, 3px left border by kind. */
export function EventBlock({
  ev,
  actions,
  heightPx,
  tooltipSide,
}: {
  ev: CalEvent;
  actions: EventActions;
  heightPx: number;
  tooltipSide: "top" | "bottom";
}) {
  const roomy = heightPx >= 64;
  return (
    <Tooltip label={<TooltipBody ev={ev} />} side={tooltipSide} className="h-full w-full">
      <EventTrigger
        ev={ev}
        actions={actions}
        style={{ borderLeftColor: KIND_COLOR[ev.kind] }}
        className="flex h-full w-full flex-col items-start gap-1 overflow-hidden rounded-lg border-l-[3px] bg-event px-2 py-1.5 text-left transition-colors hover:bg-[#26262a]"
      >
        <span className={cn("w-full break-words text-xs font-medium leading-[1.2] text-[#FAFAFA]", roomy ? "line-clamp-2" : "line-clamp-1")}>
          {ev.title}
        </span>
        <span className="w-full truncate text-xs leading-[1.2] text-text-5">{timeRange(ev)}</span>
        {ev.weightTag && heightPx >= 80 && (
          <SoftTag className="max-w-full truncate text-[11px]">{ev.weightTag.split(" · ").pop()}</SoftTag>
        )}
      </EventTrigger>
    </Tooltip>
  );
}

/** Month cell chip / all-day chip: rounded pill with a coloured left edge. */
export function EventChip({ ev, actions, tooltipSide = "top" }: { ev: CalEvent; actions: EventActions; tooltipSide?: "top" | "bottom" }) {
  return (
    <Tooltip label={<TooltipBody ev={ev} />} side={tooltipSide} className="w-full min-w-0">
      <EventTrigger
        ev={ev}
        actions={actions}
        style={{ borderLeftColor: KIND_COLOR[ev.kind] }}
        className="flex w-full min-w-0 items-center gap-1 rounded-full border-l-[3px] bg-event px-2 py-1 text-left text-[11px] leading-none text-text-2 hover:bg-[#26262a]"
      >
        <span className="truncate">{ev.title}</span>
        {ev.weightTag && <span className="ml-auto shrink-0 text-accent">{ev.weightTag.split(" · ").pop()}</span>}
      </EventTrigger>
    </Tooltip>
  );
}

/* ------------------------------------------------------------------ */
/* Header controls (same specs as ui/controls, plus test ids)          */
/* ------------------------------------------------------------------ */

/** Segmented Day | Week | Month: track --inset, 0.8px --line-2, radius 30, padding 4; active amber. */
export function ViewSwitch({ value, onChange }: { value: CalView; onChange: (v: CalView) => void }) {
  const opts: { value: CalView; label: string }[] = [
    { value: "day", label: "Day" },
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
  ];
  return (
    <div role="radiogroup" aria-label="Calendar view" className="inline-flex shrink-0 rounded-[30px] border-[0.8px] border-line-2 bg-inset p-1">
      {opts.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          data-testid={`schedule-view-${o.value}`}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[20px] px-4 py-1.5 text-xs leading-none transition-colors",
            value === o.value ? "bg-accent font-medium text-black" : "text-text-3 hover:text-text-1",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Filter chip: radius 999, padding 8px 16px, 12px, 0.8px --line-1; active amber border + 8% bg. */
export function CalFilterChip({
  active,
  icon: Icon,
  testId,
  children,
  onClick,
}: {
  active: boolean;
  icon?: LucideIcon;
  testId: string;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      data-testid={testId}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border-[0.8px] px-4 py-2 text-xs leading-none transition-colors",
        active ? "border-accent bg-accent-08 text-accent" : "border-line-1 text-text-4 hover:border-line-3",
      )}
    >
      {Icon && <Icon size={14} strokeWidth={1.5} aria-hidden />}
      {children}
    </button>
  );
}
