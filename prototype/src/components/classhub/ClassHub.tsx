"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, BookOpenText, Clock, MapPin, NotebookPen, PlayCircle, Presentation, type LucideIcon } from "lucide-react";
import type { CalEvent } from "@/data/sessions";
import { courseByCode } from "@/data/courses";
import { taskById } from "@/data/tasks";
import { DEMO_TODAY } from "@/data/clock";
import { dueLabel, fmtDayLong, fmtTime } from "@/lib/dates";
import { deriveTask, weightText } from "@/lib/rank";
import { useApp } from "@/lib/store";
import { Button, Panel } from "@/components/ui/controls";
import { DueChip, SoftTag, TypeTag } from "@/components/ui/chips";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

/**
 * S5 · Class Hub body: everything for one class in one place.
 * Shared by the /sessions/[id] page ("page") and the drawer opened from the Today strip ("drawer").
 * Section ids (hub-pre-read, hub-deck, hub-recording, hub-notes) let the strip's material chips jump to them.
 */
export function ClassHub({ ev, layout }: { ev: CalEvent; layout: "page" | "drawer" }) {
  const { state } = useApp();
  const { show } = useToast();
  const [concern, setConcern] = useState(false);
  const [reason, setReason] = useState("");

  const course = ev.courseCode ? courseByCode(ev.courseCode) : undefined;
  const linked = ev.linkedTaskId ? taskById(ev.linkedTaskId) : undefined;
  const linkedD = linked ? deriveTask(linked, state) : undefined;
  const m = ev.materials ?? {};
  const isPast = ev.date < DEMO_TODAY;
  const drawer = layout === "drawer";
  const box = drawer ? "bg-card" : "";

  return (
    <>
      <Panel className={cn(drawer ? "p-4" : "p-5", box)}>
        <p className="text-xs text-text-5">{course ? `${course.code} | ${course.name}` : ev.title}</p>
        {drawer ? (
          <p className="mt-2 text-base font-medium leading-[1.3] text-text-1">{ev.subtitle ?? ev.title}</p>
        ) : (
          <h1 className="mt-2 max-w-[760px] text-lg font-medium leading-[1.3] text-text-1">{ev.subtitle ?? ev.title}</h1>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <DueChip icon={Clock}>
            {fmtDayLong(ev.date)} · {fmtTime(ev.start)} – {fmtTime(ev.end)}
          </DueChip>
          {ev.room && <DueChip icon={MapPin}>{ev.room}</DueChip>}
          {ev.weightTag && <SoftTag>{ev.weightTag}</SoftTag>}
          {course && <span className="text-xs text-text-5">{course.faculty}</span>}
        </div>
      </Panel>

      <div className={cn("mt-4 grid gap-4", !drawer && "md:grid-cols-[1.6fr_1fr]")}>
        <div className="space-y-4">
          <Panel id="hub-pre-read" className={cn("scroll-mt-4 p-4", box)}>
            <h2 className="mb-3 text-base font-medium">Before class</h2>
            <Material
              icon={BookOpenText}
              title="Pre-read"
              desc={m.preRead ?? "No pre-read for this session"}
              action={m.preRead ? "Open pre-read" : undefined}
              onAction={() => show({ message: "Opening the pre-read (demo)." })}
              inset={drawer}
            />
          </Panel>

          <Panel id="hub-deck" className={cn("scroll-mt-4 p-4", box)}>
            <h2 className="mb-3 text-base font-medium">Deck</h2>
            <div className="flex gap-4">
              <div className="flex h-[96px] w-[150px] shrink-0 flex-col justify-between rounded-md border-[0.8px] border-line-3 bg-[#F4F4F4] p-2.5 text-black" aria-hidden>
                <span className="text-[9px] font-semibold">{course?.short ?? ev.title}</span>
                <span className="text-[8px] leading-tight text-[#444]">{(ev.subtitle ?? "").slice(0, 60)}</span>
                <span className="text-[7px] text-[#777]">PDF · 24 slides</span>
              </div>
              <div className="flex flex-col justify-between gap-2">
                <p className="text-sm text-text-2">{m.deck ?? "Deck not uploaded yet"}</p>
                {m.deck && (
                  <Button size="sm" icon={Presentation} onClick={() => show({ message: "Opening the deck (demo)." })}>
                    Open deck
                  </Button>
                )}
              </div>
            </div>
          </Panel>

          <Panel id="hub-recording" className={cn("scroll-mt-4 p-4", box)}>
            <h2 className="mb-3 text-base font-medium">Recording</h2>
            <div className={cn("flex aspect-video w-full items-center justify-center rounded-md border-[0.8px] border-line-2", drawer ? "bg-panel" : "bg-card")}>
              <div className="text-center">
                <PlayCircle size={36} className="mx-auto text-text-5" strokeWidth={1.25} />
                <p className="mt-2 text-sm text-text-4">
                  {m.recording ? "Play recording" : isPast ? "Recording processing" : "Recording appears here after class"}
                </p>
              </div>
            </div>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel id="hub-notes" className={cn("scroll-mt-4 p-4", box)}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-base font-medium">Lecture Lens notes</h2>
              <span className="text-[11px] text-text-5">Powered by AI</span>
            </div>
            <p className="text-sm leading-[1.45] text-text-3">{m.notes ?? "Notes appear after the session is transcribed."}</p>
            {m.notes && (
              <button
                type="button"
                onClick={() => show({ message: "Opening the full transcript (demo)." })}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent"
              >
                <NotebookPen size={14} /> Read the full transcript
              </button>
            )}
          </Panel>

          {linked && linkedD && (
            <Panel className={cn("p-4", box)}>
              <h2 className="mb-3 text-base font-medium">Linked assignment</h2>
              <Link
                href={`/assignments/${linked.id}`}
                className={cn("block rounded-md p-4 hover:ring-1 hover:ring-line-4", drawer ? "bg-panel" : "bg-card")}
              >
                <TypeTag type={linked.type} />
                <p className="mt-2 text-xs text-text-5">{linked.course}</p>
                <p className="mt-1 text-sm font-medium text-text-2">{linked.title}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {linkedD.done ? (
                    <DueChip tone="done">Submitted</DueChip>
                  ) : linked.dueDay ? (
                    <DueChip tone={linkedD.bucket === "overdue" ? "overdue" : "neutral"}>{dueLabel(linked.dueDay, linked.dueTime)}</DueChip>
                  ) : null}
                  {weightText(linked) && <SoftTag>{weightText(linked)}</SoftTag>}
                </div>
              </Link>
            </Panel>
          )}

          <Panel className={cn("p-4", box)}>
            <h2 className="mb-1 text-base font-medium">Attendance</h2>
            <p className="text-sm text-text-4">Marked wrong for this class? Tell your programme office.</p>
            <Button className="mt-3" icon={AlertCircle} onClick={() => setConcern(true)}>
              Raise attendance concern
            </Button>
          </Panel>
        </div>
      </div>

      <Dialog
        open={concern}
        onClose={() => setConcern(false)}
        title="Raise attendance concern"
        description={`${course?.name ?? ev.title} · ${fmtDayLong(ev.date)}, ${fmtTime(ev.start)}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConcern(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              disabled={reason.trim().length < 5}
              onClick={() => {
                setConcern(false);
                setReason("");
                show({ message: "Concern sent to the programme office. Track it in the Concern tab." });
              }}
            >
              Send concern
            </Button>
          </>
        }
      >
        <label className="block text-xs text-text-4" htmlFor="concern-reason">
          What happened?
        </label>
        <textarea
          id="concern-reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          placeholder="For example: I was in class but the scanner didn't pick me up."
          className="mt-1.5 w-full rounded-md border-[0.8px] border-line-3 bg-card p-2.5 text-sm text-text-1 placeholder:text-text-6"
        />
        {reason.length > 0 && reason.trim().length < 5 && <p className="mt-1 text-xs text-text-5">Add a few more words so the office can check.</p>}
      </Dialog>
    </>
  );
}

function Material({
  icon: Icon,
  title,
  desc,
  action,
  onAction,
  inset,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  action?: string;
  onAction?: () => void;
  inset?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3 rounded-md p-3", inset ? "bg-panel" : "bg-card")}>
      <span className="flex h-9 w-9 items-center justify-center rounded-md bg-chip">
        <Icon size={18} strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-text-5">{title}</p>
        <p className="text-sm text-text-2">{desc}</p>
      </div>
      {action && (
        <Button size="sm" onClick={onAction}>
          {action}
        </Button>
      )}
    </div>
  );
}
