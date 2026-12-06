"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookOpen, CalendarDays, ChevronRight, Clock, FileText, MapPin, Presentation, Sparkles, Video } from "lucide-react";
import { DEMO_TIME, DEMO_TODAY } from "@/data/clock";
import { EVENTS, sessionsOn, type CalEvent } from "@/data/sessions";
import { taskById } from "@/data/tasks";
import { dueLabel, fmtDayLong, fmtTime, isValidDay, toMinutes } from "@/lib/dates";
import { weightText } from "@/lib/rank";
import { useApp } from "@/lib/store";
import { DueChip, SoftTag } from "@/components/ui/chips";
import { Tooltip } from "@/components/ui/tooltip";
import { JudgePin } from "@/components/shell/JudgePin";
import { cn } from "@/lib/cn";
import { ClassHubDrawer } from "@/components/classhub/ClassHubDrawer";

type OpenHub = (id: string, section?: string) => void;

/** Plain click opens the drawer; Ctrl/Cmd/Shift/middle click keeps normal link behaviour (new tab, full page). */
const drawerClick = (open: () => void) => (ev: React.MouseEvent) => {
  if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
  ev.preventDefault();
  open();
};

/** Next day after `date` that has a class, with its first session. */
function nextClassAfter(date: string): CalEvent | undefined {
  return EVENTS.filter((e) => (e.kind === "session" || e.kind === "assessment") && e.date > date).sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  )[0];
}

/** "Next class in 20 min" / "Happening now" relative to the demo clock. */
function statusFor(e: CalEvent, date: string, nextId?: string): { label: string; tone: "accent" | "quiet" } | null {
  if (date !== DEMO_TODAY) return null;
  const now = toMinutes(DEMO_TIME);
  const s = toMinutes(e.start);
  const end = toMinutes(e.end);
  if (now >= s && now < end) return { label: "Happening now", tone: "accent" };
  if (now >= end) return { label: "Done for today", tone: "quiet" };
  if (e.id === nextId) {
    const mins = s - now;
    const label = mins < 60 ? `Next class in ${mins} min` : `Next class at ${fmtTime(e.start)}`;
    return { label, tone: "accent" };
  }
  return null;
}

/** S1 · "Today" class strip. Pass `date` to show another day (e.g. to demo the empty state). */
export function TodayStrip({
  date = DEMO_TODAY,
  className,
  onOpenHub,
}: {
  date?: string;
  className?: string;
  onOpenHub: OpenHub;
}) {
  const { state } = useApp();
  if (state.mode === "before") return null; // Current Coach has no Today strip

  const sessions = sessionsOn(date);
  const isToday = date === DEMO_TODAY;
  const now = toMinutes(DEMO_TIME);
  const nextId = isToday ? sessions.find((e) => toMinutes(e.start) > now)?.id : undefined;
  const next = nextClassAfter(date);

  return (
    <section
      aria-label={isToday ? "Today's classes" : `Classes on ${fmtDayLong(date)}`}
      data-testid="today-strip"
      className={cn("relative rounded-lg bg-panel px-4 py-3", className)}
    >
      <JudgePin id="today-strip" />
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-medium text-text-1">{isToday ? "Today" : fmtDayLong(date)}</h2>
          <span className="text-xs text-text-5">
            {isToday ? `${fmtDayLong(date)} · ` : ""}
            {sessions.length} {sessions.length === 1 ? "class" : "classes"}
          </span>
        </div>
        <Link
          href={`/schedule?view=day&date=${date}`}
          className="flex items-center gap-1 rounded-md text-xs text-text-4 hover:text-text-1"
        >
          Open schedule <ChevronRight size={14} strokeWidth={1.5} aria-hidden />
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div data-testid="today-strip-empty" className="flex items-center gap-3 rounded-md bg-card px-4 py-4 text-sm text-text-3">
          <CalendarDays size={18} strokeWidth={1.5} className="shrink-0 text-text-5" aria-hidden />
          <p>
            {isToday ? "No classes today." : `No classes on ${fmtDayLong(date)}.`}
            {next && (
              <>
                {" "}
                Next:{" "}
                <Link href={`/sessions/${next.id}`} className="font-medium text-accent underline-offset-2 hover:underline">
                  {fmtDayLong(next.date)}, {fmtTime(next.start)} · {next.title}
                </Link>
              </>
            )}
          </p>
        </div>
      ) : (
        <ul className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
          {sessions.map((e) => (
            <SessionCard key={e.id} e={e} status={statusFor(e, date, nextId)} onOpen={onOpenHub} />
          ))}
        </ul>
      )}
    </section>
  );
}

function SessionCard({
  e,
  status,
  onOpen,
}: {
  e: CalEvent;
  status: { label: string; tone: "accent" | "quiet" } | null;
  onOpen: OpenHub;
}) {
  const m = e.materials;
  const task = e.linkedTaskId ? taskById(e.linkedTaskId) : undefined;
  const w = task ? weightText(task) : undefined;
  const href = `/sessions/${e.id}`;

  const mats: { key: string; label: string; Icon: typeof BookOpen; title?: string; muted?: boolean }[] = m
    ? [
        { key: "pre-read", label: "Pre-read", Icon: BookOpen, title: m.preRead },
        { key: "deck", label: "Deck", Icon: Presentation, title: m.deck },
        m.recording
          ? { key: "recording", label: "Recording", Icon: Video, title: "Class recording" }
          : { key: "recording", label: "Recording · after class", Icon: Video, title: "The recording is posted after class", muted: true },
        { key: "notes", label: "Lens notes", Icon: Sparkles, title: m.notes },
      ]
    : [];

  return (
    <li
      data-testid={`today-card-${e.id}`}
      className="flex w-[300px] shrink-0 snap-start flex-col gap-2.5 rounded-md bg-card p-4 sm:w-[320px]"
    >
      <div className="flex min-h-[26px] items-center justify-between gap-2">
        <p className="truncate text-xs text-text-5">
          {e.courseCode ? `${e.courseCode} | ` : ""}
          {e.title}
        </p>
        {status && (
          <DueChip tone={status.tone} className="shrink-0 py-1">
            {status.label}
          </DueChip>
        )}
      </div>
      <Link
        href={href}
        onClick={drawerClick(() => onOpen(e.id))}
        data-testid={`today-open-${e.id}`}
        className="rounded-sm text-sm font-medium leading-[1.3] text-text-2 hover:text-text-1"
      >
        <span className="line-clamp-2">{e.subtitle ?? e.title}</span>
      </Link>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-4">
        <span className="flex items-center gap-1">
          <Clock size={13} strokeWidth={1.5} aria-hidden />
          {fmtTime(e.start)} – {fmtTime(e.end)}
        </span>
        {e.room && (
          <span className="flex items-center gap-1">
            <MapPin size={13} strokeWidth={1.5} aria-hidden />
            {e.room}
          </span>
        )}
        {e.weightTag && <SoftTag>{e.weightTag}</SoftTag>}
      </div>

      {mats.length > 0 ? (
        <div className="flex flex-wrap gap-1.5" aria-label="Class materials">
          {mats.map(({ key, label, Icon, title, muted }) => (
            <Tooltip key={key} label={title ?? label} side="top">
              <Link
                href={`${href}#hub-${key}`}
                onClick={drawerClick(() => onOpen(e.id, key))}
                aria-label={`${label}: ${title ?? ""}`.replace(/: $/, "")}
                className={cn(
                  "flex h-7 items-center gap-1.5 rounded-md border-[0.8px] border-line-3 px-2 text-xs transition-colors hover:border-line-6",
                  muted ? "text-text-5" : "text-text-3 hover:text-text-1",
                )}
              >
                <Icon size={14} strokeWidth={1.5} aria-hidden />
                {label}
              </Link>
            </Tooltip>
          ))}
        </div>
      ) : (
        <Link href={href} onClick={drawerClick(() => onOpen(e.id))} className="w-fit rounded-sm text-xs text-text-4 hover:text-text-1">
          Materials will appear in the Class Hub
        </Link>
      )}

      {task && (
        <Link
          href={`/assignments/${task.id}`}
          className="mt-auto flex items-start gap-2 rounded-md border-t-[0.8px] border-line-2 pt-2.5 text-xs hover:[&_.t]:text-text-1"
        >
          <FileText size={14} strokeWidth={1.5} className="mt-px shrink-0 text-type-assignment" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="t block truncate text-text-3">{task.title}</span>
            <span className="mt-1 flex flex-wrap items-center gap-2 text-text-5">
              {task.dueDay && dueLabel(task.dueDay, task.dueTime)}
              {w && <SoftTag>{w}</SoftTag>}
            </span>
          </span>
        </Link>
      )}
    </li>
  );
}

/** Reads `?day=YYYY-MM-DD` so the empty state can be demonstrated (e.g. `/?day=2026-12-12`). */
function TodayStripFromParams({ className, onOpenHub }: { className?: string; onOpenHub: OpenHub }) {
  const params = useSearchParams();
  const day = params.get("day");
  return <TodayStrip date={isValidDay(day) ? day : DEMO_TODAY} className={className} onOpenHub={onOpenHub} />;
}

/**
 * The drawer state lives here, above the Suspense boundary: the strip renders once as a fallback and
 * again once search params are read, and a click on the first copy must not be lost when it swaps.
 */
export function TodayStripRouted({ className }: { className?: string }) {
  const [hub, setHub] = useState<{ id: string; section?: string } | null>(null);
  const openHub = useCallback<OpenHub>((id, section) => setHub({ id, section }), []);
  const closeHub = useCallback(() => setHub(null), []);
  return (
    <>
      <Suspense fallback={<TodayStrip className={className} onOpenHub={openHub} />}>
        <TodayStripFromParams className={className} onOpenHub={openHub} />
      </Suspense>
      <ClassHubDrawer id={hub?.id ?? null} section={hub?.section} onClose={closeHub} />
    </>
  );
}
