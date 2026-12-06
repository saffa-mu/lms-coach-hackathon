"use client";

import { useState } from "react";
import { Panel } from "@/components/ui/controls";
import { DEFAULT_SCHEDULE, type ScheduleState } from "@/components/calendar/model";
import { ScheduleSurface } from "@/components/calendar/ScheduleSurface";

/**
 * Dashboard Schedule card: same calendar as /schedule, compact Week view of the demo week.
 * Local state only (no URL). Course events open the course page with a "Back to Dashboard" breadcrumb.
 */
export function ScheduleCard() {
  const [value, setValue] = useState<ScheduleState>(DEFAULT_SCHEDULE);
  return (
    <Panel className="min-w-0 p-4" aria-label="Schedule" data-testid="schedule-card">
      <ScheduleSurface variant="card" value={value} onChange={setValue} fromHref="/" />
    </Panel>
  );
}

/** Placeholder while the schedule reads the URL and saved state. */
export function ScheduleSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading schedule" className="flex flex-col gap-3">
      <div className="h-9 w-64 rounded-lg bg-panel" />
      <div className="h-8 w-96 max-w-full rounded-full bg-panel" />
      <div className="h-[600px] rounded-xl border-[0.8px] border-line-1 bg-card" />
    </div>
  );
}
