"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Upload } from "lucide-react";
import { useApp } from "@/lib/store";
import { deriveTask, weightText, type DerivedTask } from "@/lib/rank";
import { taskById, type Task } from "@/data/tasks";
import { courseByCode } from "@/data/courses";
import { fmtDayLong, fmtTime } from "@/lib/dates";
import { DueChip, SoftTag, TypeTag } from "@/components/ui/chips";
import { Button, Panel } from "@/components/ui/controls";
import { useToast } from "@/components/ui/toast";
import { TeamBlock } from "@/components/team/TeamBlock";
import { statusOf } from "../status";

export default function AssignmentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const task = id ? taskById(decodeURIComponent(id)) : undefined;

  return (
    <div className="mx-auto max-w-[820px] py-4">
      <BackLink />
      {task ? <Detail task={task} /> : <NotFound id={id} />}
    </div>
  );
}

function BackLink() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push("/assignments");
      }}
      className="mb-3 inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-sm text-text-4 hover:text-text-1"
    >
      <ArrowLeft size={16} aria-hidden /> Back
    </button>
  );
}

function NotFound({ id }: { id?: string }) {
  return (
    <Panel className="p-6" data-testid="assignment-not-found">
      <h1 className="text-base font-medium text-text-1">We couldn&apos;t find that assignment</h1>
      <p className="mt-2 text-sm leading-[1.45] text-text-4">
        {id ? (
          <>
            There&apos;s no assignment with the link <span className="font-mono text-text-2">{id}</span>. It may have been removed, or the link
            was copied incompletely.
          </>
        ) : (
          "The link is missing the assignment name."
        )}
      </p>
      <Link
        href="/assignments"
        className="mt-4 inline-flex h-9 items-center rounded-lg bg-accent px-4 text-[13px] font-medium text-black hover:bg-[#f5c97f]"
      >
        See all assignments
      </Link>
    </Panel>
  );
}

function Detail({ task }: { task: Task }) {
  const { state } = useApp();
  const d = deriveTask(task, state);
  const st = statusOf(d, state);
  const course = task.courseCode ? courseByCode(task.courseCode) : undefined;
  const w = weightText(task);
  const weightage = task.weight ? `${task.weight}%` : (task.weightLabel ?? "Not graded");

  return (
    <article className="flex flex-col gap-3">
      <Panel className="p-4 md:p-5">
        <p className="text-xs text-text-5">{task.courseCode ? `${task.courseCode} | ${course?.name ?? task.course}` : task.course}</p>
        {course && <p className="mt-1 text-xs text-text-5">Faculty: {course.faculty}</p>}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <TypeTag type={task.type} />
          {task.mode === "group" && <SoftTag>Group</SoftTag>}
        </div>
        <h1 className="mt-3 text-lg font-medium leading-[1.3] text-text-1">{task.title}</h1>

        {task.description && <Description text={task.description} />}

        <dl className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Meta label="Total Points">{task.totalPoints ?? "—"}</Meta>
          <Meta label="Weightage">{weightage}</Meta>
          <Meta label="Due date">{task.dueDay ? `${fmtDayLong(task.dueDay)}${task.dueTime ? `, ${fmtTime(task.dueTime)}` : ""}` : "—"}</Meta>
          <Meta label="Status">
            <span data-testid="assignment-status">{st.text.split(" · ")[0]}</span>
          </Meta>
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <DueChip tone={st.tone} icon={st.icon}>
            {st.text}
          </DueChip>
          {w && <SoftTag>{w}</SoftTag>}
        </div>
      </Panel>

      {task.mode === "group" ? <TeamBlock task={task} /> : <IndividualSubmission d={d} />}
    </article>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md bg-card px-3 py-2.5">
      <dt className="text-[11px] text-text-5">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-text-2">{children}</dd>
    </div>
  );
}

function Description({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 160;
  return (
    <div className="mt-3">
      <p id="assignment-desc" className={`text-sm leading-[1.5] text-text-4 ${!open && long ? "line-clamp-3" : ""}`}>
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls="assignment-desc"
          onClick={() => setOpen((v) => !v)}
          className="mt-1 rounded text-xs font-medium text-accent hover:underline"
        >
          {open ? "See less" : "See more"}
        </button>
      )}
    </div>
  );
}

function IndividualSubmission({ d }: { d: DerivedTask }) {
  const { update } = useApp();
  const { show } = useToast();
  const t = d.task;

  const quiet = (msg: string) => (
    <section className="rounded-lg bg-card p-4" data-testid="submission-area">
      <p className="text-sm text-text-3">{msg}</p>
    </section>
  );
  if (d.bucket === "archived") return quiet("Archived from Term 2 · already graded");
  if (d.bucket === "in-class") return quiet("Graded in class: nothing to upload");
  if (d.bucket === "pending-result") return quiet("Taken in class: result pending");

  if (d.done && d.submission) {
    return (
      <section className="flex flex-col gap-2 rounded-lg bg-card p-4" data-testid="submission-area">
        <p className="flex items-center gap-2 text-sm text-green">
          <CheckCircle2 size={16} aria-hidden /> Submitted by you · {d.submission.at} · {d.submission.file}
        </p>
        <p className="text-xs text-text-5">Your faculty can see it now. You&apos;ll get a notification when it&apos;s graded.</p>
      </section>
    );
  }

  const late = d.bucket === "overdue";
  return (
    <section className="flex flex-col gap-3 rounded-lg bg-card p-4" data-testid="submission-area">
      <p className="text-sm text-text-3">
        {late ? "This is past its due date. You can still upload; your faculty decides on late marks." : "Upload one file (PDF, DOCX or PPTX, max 25 MB)."}
      </p>
      <div>
        <Button
          variant="primary"
          icon={Upload}
          data-testid="upload-button"
          onClick={() => {
            update((s) => ({ doneTasks: s.doneTasks.includes(t.id) ? s.doneTasks : [...s.doneTasks, t.id] }));
            show({
              message: `Uploaded your submission for ${t.title}`,
              undo: () => update((s) => ({ doneTasks: s.doneTasks.filter((x) => x !== t.id) })),
            });
          }}
        >
          {late ? "Upload late submission" : "Upload submission"}
        </Button>
      </div>
    </section>
  );
}
