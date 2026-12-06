"use client";

import { noteById } from "@/data/judge-notes";
import { useApp } from "@/lib/store";
import { Popover } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";

/**
 * Numbered amber pin shown only in Judge mode. Place inside a `relative` parent.
 * Clicking opens Problem (with evidence) · Fix · Nielsen # · Build effort.
 */
export function JudgePin({
  id,
  className,
  align = "start",
  side = "bottom",
}: {
  id: string;
  className?: string;
  align?: "start" | "end" | "center";
  side?: "bottom" | "top";
}) {
  const { state } = useApp();
  const note = noteById(id);
  if (!state.judge || !note) return null;

  return (
    <Popover
      label={`Judge note ${note.n}: ${note.title}`}
      align={align}
      side={side}
      className={cn("absolute z-[45]", className ?? "-left-2 -top-2")}
      panelClassName="w-[340px]"
      trigger={({ open, toggle, id: pid }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={pid}
          aria-label={`Judge note ${note.n}: ${note.title}`}
          data-testid={`judge-pin-${note.id}`}
          className="animate-pin flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-black ring-2 ring-bg"
        >
          {note.n}
        </button>
      )}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-black">{note.n}</span>
          <p className="text-sm font-medium text-text-1">{note.title}</p>
        </div>
        <Field label="Problem">
          {note.problem}
          <span className="mt-1.5 block rounded-md bg-accent-08 px-2 py-1.5 text-xs text-accent">{note.evidence}</span>
        </Field>
        <Field label="Fix">{note.fix}</Field>
        <Field label="Nielsen">{note.nielsen}</Field>
        <Field label="Build effort">
          <span className={cn("font-medium", note.effortKind === "frontend" ? "text-green" : "text-yellow")}>{note.effort}</span>
        </Field>
      </div>
    </Popover>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-0.5 text-[11px] font-semibold text-text-5">{label}</p>
      <div className="text-[13px] leading-[1.45] text-text-3">{children}</div>
    </div>
  );
}
