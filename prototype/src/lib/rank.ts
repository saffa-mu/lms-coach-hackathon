import { CURRENT_TERM, DEMO_TODAY } from "@/data/clock";
import { TASKS, teamById, type Submission, type Task } from "@/data/tasks";
import { FORMS, type FormItem } from "@/data/forms";
import { daysBetween } from "@/lib/dates";
import type { AppState } from "@/lib/store";

export type Bucket = "today" | "upcoming" | "overdue" | "in-class" | "pending-result" | "archived" | "done";

export type DerivedTask = {
  task: Task;
  bucket: Bucket;
  done: boolean;
  submission?: Submission;
  /** how the submission counts for this student */
  via?: "you" | "team" | "claim";
  teamName?: string;
};

/** The one place that decides a task's honest status (BUILD_PROMPT §7). */
export function deriveTask(task: Task, s: AppState): DerivedTask {
  const team = teamById(task.teamId);
  let submission: Submission | undefined;
  let via: DerivedTask["via"];

  if (task.id === "dm-group-1") {
    if (s.dmReplacedByYou) {
      submission = s.dmReplacedByYou;
      via = "you";
    } else if (s.dmMode !== "sheet-unclaimed" && task.submission) {
      submission = task.submission;
      via = s.dmMode === "sheet-claimed" ? "claim" : "team";
    }
  } else if (task.id === "cep-teardown") {
    if (s.cepSubmission) {
      submission = s.cepSubmission;
      via = s.cepSubmission.by.startsWith("Aarav") ? "you" : "team";
    }
  } else if (s.doneTasks.includes(task.id)) {
    submission = { by: "Aarav Sharma", at: "8 Dec, 8:41 AM", file: "submission.pdf" };
    via = "you";
  }

  const done = !!submission;
  const base = { task, done, submission, via, teamName: team?.name };

  if (task.term !== CURRENT_TERM) return { ...base, bucket: "archived" };
  if (task.mode === "in-class") return { ...base, bucket: "in-class" };
  if (task.mode === "in-class-exam") return { ...base, bucket: "pending-result" };
  if (!task.dueDay) return { ...base, bucket: "upcoming" };

  const diff = daysBetween(DEMO_TODAY, task.dueDay);
  if (diff === 0) return { ...base, bucket: "today" }; // done-today still shows in Today (green)
  if (diff < 0) return { ...base, bucket: done ? "done" : "overdue" };
  return { ...base, bucket: "upcoming" };
}

/**
 * Ranking rule shown in the "Why this order?" tooltip:
 * graded work first; within the next 3 days, the item worth most of your grade goes on top,
 * then by due date; after that, by due date then weightage; done items sink to the bottom.
 */
export const RANK_RULE =
  "Graded work comes first. Anything due in the next 3 days is ordered by how much it counts toward your grade, then by due date. Later work follows by due date. Optional forms live in the Forms tab, and work a teammate already submitted drops to the bottom with a green check.";

const weightOf = (t: Task) => t.weight ?? 0;

export function rankTasks(list: DerivedTask[]): DerivedTask[] {
  return [...list].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.task.graded !== b.task.graded) return a.task.graded ? -1 : 1;
    const da = a.task.dueDay ? daysBetween(DEMO_TODAY, a.task.dueDay) : 999;
    const db = b.task.dueDay ? daysBetween(DEMO_TODAY, b.task.dueDay) : 999;
    const soonA = da <= 3;
    const soonB = db <= 3;
    if (soonA !== soonB) return soonA ? -1 : 1;
    if (soonA && soonB) {
      if (weightOf(a.task) !== weightOf(b.task)) return weightOf(b.task) - weightOf(a.task);
      return da - db;
    }
    if (da !== db) return da - db;
    return weightOf(b.task) - weightOf(a.task);
  });
}

export function allDerived(s: AppState): DerivedTask[] {
  return TASKS.map((t) => deriveTask(t, s));
}

export function tasksIn(s: AppState, bucket: Bucket): DerivedTask[] {
  return rankTasks(allDerived(s).filter((d) => d.bucket === bucket));
}

/* ---------------- Forms ---------------- */

export type DerivedForm = FormItem & { hidden: boolean; filled: boolean; pastDue: boolean };

export function deriveForms(s: AppState): DerivedForm[] {
  return FORMS.map((f) => ({
    ...f,
    hidden: (f.audience === "not-attended" && !s.restoredForms.includes(f.id)) || s.hiddenForms.includes(f.id),
    filled: s.filledForms.includes(f.id),
    pastDue: daysBetween(DEMO_TODAY, f.dueDay) < 0,
  }));
}

/** Required forms still to fill this week (drives the banner). */
export function requiredOpenForms(s: AppState) {
  return deriveForms(s).filter((f) => f.required && !f.filled);
}

/** Display string for weight. */
export function weightText(t: Task): string | undefined {
  if (t.weight) return `Counts ${t.weight}%`;
  if (t.weightLabel) return `Counts for ${t.weightLabel.toLowerCase()}`;
  return undefined;
}
