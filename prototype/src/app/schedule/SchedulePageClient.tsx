"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DEMO_TODAY } from "@/data/clock";
import { useApp } from "@/lib/store";
import {
  monthStart,
  parseSaved,
  resolveSchedule,
  SCHEDULE_KEY,
  scheduleHref,
  scheduleQuery,
  type ScheduleState,
} from "@/components/calendar/model";
import { ScheduleSurface } from "@/components/calendar/ScheduleSurface";
import { ScheduleSkeleton } from "@/components/calendar/ScheduleCard";

const noopSubscribe = () => () => {};
const readSaved = () => {
  try {
    return window.sessionStorage.getItem(SCHEDULE_KEY);
  } catch {
    return null;
  }
};

/** /schedule: "keep my place". Coach Today keeps state in the URL; Current Coach replays the reset bug. */
export function SchedulePageClient() {
  const { state, ready } = useApp();
  if (!ready) return <ScheduleSkeleton />;
  return state.mode === "before" ? <BeforeSchedule /> : <AfterSchedule />;
}

/**
 * URL is the source of truth: ?view=week&date=2026-12-14&filter=all.
 * Missing or invalid params fall back (per field) to the last state in sessionStorage, then defaults.
 * Every change uses router.replace, so browser Back leaves the page instead of stepping through weeks.
 */
function AfterSchedule() {
  const sp = useSearchParams();
  const router = useRouter();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const savedRaw = useSyncExternalStore(noopSubscribe, readSaved, () => null);
  const saved = useMemo(() => parseSaved(savedRaw), [savedRaw]);

  const value = useMemo(() => resolveSchedule(sp, saved), [sp, saved]);
  const query = scheduleQuery(value);
  const canonical = sp.toString() === query;

  useEffect(() => {
    if (!hydrated) return;
    if (!canonical) {
      // Restore saved place / repair bad params without adding a history entry.
      router.replace(`/schedule?${query}`, { scroll: false });
      return;
    }
    try {
      window.sessionStorage.setItem(SCHEDULE_KEY, JSON.stringify(value));
    } catch {
      /* storage blocked: the URL still keeps the place */
    }
  }, [hydrated, canonical, query, router, value]);

  const go = useCallback((next: ScheduleState) => router.replace(scheduleHref(next), { scroll: false }), [router]);

  return (
    <ScheduleSurface variant="page" value={value} onChange={go} fromHref={`/schedule?${query}`} keyboard pins />
  );
}

/**
 * Current Coach replay: ignores the URL and saved state, always opens Month of the current month,
 * never writes the URL. So coming Back from a course page resets the view (the bug).
 */
function BeforeSchedule() {
  const [value, setValue] = useState<ScheduleState>({ view: "month", date: monthStart(DEMO_TODAY), filter: "all" });
  return <ScheduleSurface variant="page" value={value} onChange={setValue} fromHref="/schedule" keyboard pins />;
}
