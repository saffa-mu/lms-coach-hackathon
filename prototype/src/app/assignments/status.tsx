import { Archive, CheckCircle2, Clock, GraduationCap, Hourglass, type LucideIcon } from "lucide-react";
import { DEMO_TODAY } from "@/data/clock";
import type { DerivedTask } from "@/lib/rank";
import type { AppState } from "@/lib/store";
import type { ChipTone } from "@/components/ui/chips";
import { daysBetween, dueLabel } from "@/lib/dates";

export type StatusInfo = { tone: ChipTone; text: string; icon?: LucideIcon };

const first = (name: string) => name.split(" ")[0];

/** One honest status line per task, shared by the list and the detail page (Nielsen #1). */
export function statusOf(d: DerivedTask, s: AppState): StatusInfo {
  const t = d.task;
  if (d.bucket === "archived") return { tone: "quiet", text: "Archived from Term 2 · already graded", icon: Archive };
  if (d.bucket === "in-class") return { tone: "quiet", text: "Graded in class: nothing to upload", icon: GraduationCap };
  if (d.bucket === "pending-result") return { tone: "quiet", text: "Taken in class: result pending", icon: Hourglass };

  if (d.done && d.submission) {
    if (d.via === "you") {
      return {
        tone: "done",
        text: t.mode === "group" ? "Submitted by you · counts for your team" : "Submitted by you",
        icon: CheckCircle2,
      };
    }
    return { tone: "done", text: `Submitted by ${first(d.submission.by)} · counts for you`, icon: CheckCircle2 };
  }

  if (!t.dueDay) return { tone: "neutral", text: "No due date" };
  const diff = daysBetween(DEMO_TODAY, t.dueDay);
  if (t.id === "dm-group-1" && s.dmMode === "sheet-unclaimed" && diff === 0) {
    return { tone: "neutral", text: "Not submitted by you · due tonight", icon: Clock };
  }
  if (t.id === "cep-teardown" && diff >= 0) {
    return { tone: "neutral", text: `Not submitted yet · ${dueLabel(t.dueDay, t.dueTime)}`, icon: Clock };
  }
  return { tone: diff < 0 ? "overdue" : "neutral", text: dueLabel(t.dueDay, t.dueTime), icon: Clock };
}
