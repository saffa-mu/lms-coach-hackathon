"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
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

  const urlValue = useMemo(() => resolveSchedule(sp, saved), [sp, saved]);
  const urlQuery = scheduleQuery(urlValue);
  const canonical = sp.toString() === urlQuery;

  // Show the week you clicked to at once. router.replace takes a server round trip, so on a slow
  // network fast ‹ › clicks would otherwise compute from the week still in the URL.
  // Once the URL catches up, `pending` matches it and the URL is the source of truth again.
  const [pending, setPending] = useState<ScheduleState | null>(null);
  const pendingQuery = pending ? scheduleQuery(pending) : null;
  const value = pending && pendingQuery !== urlQuery ? pending : urlValue;
  const query = scheduleQuery(value);
  // URL at the moment of the last click, to tell a late stale replace from "not caught up yet".
  const urlAtClick = useRef<string | null>(null);
  const urlQueryRef = useRef(urlQuery);
  useEffect(() => {
    urlQueryRef.current = urlQuery;
  }, [urlQuery]);

  useEffect(() => {
    if (!hydrated) return;
    if (pending) {
      if (pendingQuery === urlQuery) {
        // URL caught up: drop the optimistic copy.
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync local mirror to the URL
        setPending(null);
      } else if (urlQuery !== urlAtClick.current) {
        // An older replace (e.g. the canonical-URL repair on load) landed after the click.
        // Re-apply the click so the URL and the calendar agree.
        urlAtClick.current = urlQuery;
        router.replace(scheduleHref(pending), { scroll: false });
      }
      return;
    }
    if (!canonical) {
      // Restore saved place / repair bad params without adding a history entry.
      router.replace(`/schedule?${urlQuery}`, { scroll: false });
      return;
    }
    try {
      window.sessionStorage.setItem(SCHEDULE_KEY, JSON.stringify(urlValue));
    } catch {
      /* storage blocked: the URL still keeps the place */
    }
  }, [hydrated, pending, pendingQuery, canonical, urlQuery, router, urlValue]);

  const go = useCallback(
    (next: ScheduleState) => {
      urlAtClick.current = urlQueryRef.current;
      setPending(next);
      router.replace(scheduleHref(next), { scroll: false });
    },
    [router],
  );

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
