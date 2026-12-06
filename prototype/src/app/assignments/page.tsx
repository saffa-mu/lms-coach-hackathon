"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight, Users } from "lucide-react";
import { useApp } from "@/lib/store";
import { allDerived, rankTasks, weightText, type DerivedTask } from "@/lib/rank";
import { DueChip, SoftTag, TypeTag } from "@/components/ui/chips";
import { Panel } from "@/components/ui/controls";
import { cn } from "@/lib/cn";
import { statusOf } from "./status";

const hasWeight = (d: DerivedTask) => !!(d.task.weight || d.task.weightLabel);

export default function AssignmentsPage() {
  const { state } = useApp();
  const [hideZero, setHideZero] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const all = allDerived(state);
  const visible = (d: DerivedTask) => !hideZero || hasWeight(d);
  const current = rankTasks(all.filter((d) => d.bucket !== "archived")).filter(visible);
  const archived = all.filter((d) => d.bucket === "archived").filter(visible);

  return (
    <div className="mx-auto max-w-[920px] py-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-base font-medium text-text-1">Assignments</h1>
          <p className="mt-1 text-xs text-text-5">Term 3 · {current.length} items · graded work first</p>
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-text-4">
          <span>Hide zero-weightage</span>
          <button
            type="button"
            role="switch"
            aria-checked={hideZero}
            aria-label="Hide zero-weightage"
            onClick={() => setHideZero((v) => !v)}
            className={cn(
              "relative h-5 w-9 rounded-full border-[0.8px] transition-colors",
              hideZero ? "border-accent bg-accent" : "border-line-4 bg-inset",
            )}
          >
            <span
              className={cn(
                "absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full transition-all",
                hideZero ? "left-[18px] bg-black" : "left-[3px] bg-text-5",
              )}
            />
          </button>
        </label>
      </div>

      <Panel className="p-3 md:p-4">
        <ul className="flex flex-col gap-2">
          {current.map((d) => (
            <li key={d.task.id}>
              <TaskRow d={d} />
            </li>
          ))}
        </ul>
        {current.length === 0 && <p className="p-4 text-sm text-text-5">Nothing here with the current filter.</p>}

        <div className="mt-4 border-t-[0.8px] border-line-2 pt-3">
          <button
            type="button"
            aria-expanded={archiveOpen}
            aria-controls="archived-list"
            onClick={() => setArchiveOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-md px-1 py-1 text-xs text-text-4 hover:text-text-1"
          >
            {archiveOpen ? <ChevronDown size={14} aria-hidden /> : <ChevronRight size={14} aria-hidden />}
            Archived from Term 2 ({archived.length})
          </button>
          {archiveOpen && (
            <ul id="archived-list" className="mt-2 flex flex-col gap-2">
              {archived.map((d) => (
                <li key={d.task.id}>
                  <TaskRow d={d} />
                </li>
              ))}
              {archived.length === 0 && <li className="px-1 text-xs text-text-5">Nothing archived with the current filter.</li>}
            </ul>
          )}
        </div>
      </Panel>

      <p className="mt-3 text-xs text-text-5">
        Feedback and event forms live in the{" "}
        <Link href="/forms" className="text-accent underline-offset-2 hover:underline">
          Forms tab
        </Link>
        .
      </p>
    </div>
  );
}

function TaskRow({ d }: { d: DerivedTask }) {
  const { state } = useApp();
  const st = statusOf(d, state);
  const w = weightText(d.task);
  return (
    <Link
      href={`/assignments/${d.task.id}`}
      data-testid={`assignment-row-${d.task.id}`}
      className="flex flex-col gap-2 rounded-md bg-card p-4 transition-colors hover:bg-[#18181b]"
    >
      <TypeTag type={d.task.type} />
      <span className="text-xs text-text-5">{d.task.course}</span>
      <span className="text-sm font-medium text-text-2">{d.task.title}</span>
      <span className="flex flex-wrap items-center gap-2">
        <DueChip tone={st.tone} icon={st.icon}>
          {st.text}
        </DueChip>
        {w && <SoftTag>{w}</SoftTag>}
        {d.teamName && (
          <span className="inline-flex items-center gap-1 text-xs text-text-5">
            <Users size={13} aria-hidden /> {d.teamName}
          </span>
        )}
      </span>
    </Link>
  );
}
