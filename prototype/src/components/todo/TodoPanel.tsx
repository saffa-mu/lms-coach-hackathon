"use client";

import { useState } from "react";
import { Archive, ChevronDown, ClipboardCheck, Info, Sparkles, Users, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { RANK_RULE, requiredOpenForms, deriveForms, tasksIn, weightText, type DerivedTask } from "@/lib/rank";
import { dueLabel, parseDay } from "@/lib/dates";
import { DEMO_TODAY } from "@/data/clock";
import { teamById } from "@/data/tasks";
import { BEFORE_FEEDBACK, BEFORE_OVERDUE, BEFORE_TODAY, BEFORE_UPCOMING, type BeforeItem } from "@/data/before";
import { useToast } from "@/components/ui/toast";
import { Button, Panel, TabPill } from "@/components/ui/controls";
import { DueChip, SoftTag } from "@/components/ui/chips";
import { Popover } from "@/components/ui/tooltip";
import { JudgePin } from "@/components/shell/JudgePin";
import { EmptyState, ListCard, QuietLine } from "@/components/todo/ListCard";
import { FormsList } from "@/components/todo/FormsList";
import { cn } from "@/lib/cn";

type TabKey = "today" | "upcoming" | "overdue" | "forms" | "feedback" | "concern";

const TAB_LABEL: Record<TabKey, string> = {
  today: "Today",
  upcoming: "Upcoming",
  overdue: "Overdue",
  forms: "Forms",
  feedback: "Feedback",
  concern: "Concern",
};

const PIN_FOR_TAB: Partial<Record<TabKey, string>> = { forms: "forms-tab", overdue: "overdue" };

const firstName = (name: string) => name.split(" ")[0];

/** S1 · To-Do panel ("Coach Today"). In Before mode it replays the current Coach lists. */
export function TodoPanel({ className }: { className?: string }) {
  const { state, update } = useApp();
  const { show } = useToast();
  const before = state.mode === "before";
  const [rawTab, setTab] = useState<TabKey>("today");
  const tab: TabKey = before && rawTab === "forms" ? "today" : rawTab;

  const today = tasksIn(state, "today");
  const upcoming = tasksIn(state, "upcoming");
  const overdue = tasksIn(state, "overdue");
  const forms = deriveForms(state).filter((f) => !f.hidden && !f.filled);
  const reqOpen = requiredOpenForms(state);

  const tabs: TabKey[] = before
    ? ["today", "upcoming", "overdue", "feedback", "concern"]
    : ["today", "upcoming", "overdue", "forms", "feedback", "concern"];

  const counts: Record<TabKey, number> = before
    ? { today: BEFORE_TODAY.length, upcoming: BEFORE_UPCOMING.length, overdue: BEFORE_OVERDUE.length, forms: 0, feedback: BEFORE_FEEDBACK.length, concern: 0 }
    : {
        today: today.filter((d) => !d.done).length,
        upcoming: upcoming.length,
        overdue: overdue.length,
        forms: forms.length,
        feedback: 0,
        concern: 0,
      };

  const showBanner = !before && reqOpen.length > 0 && !state.bannerSnoozed;
  const d = parseDay(DEMO_TODAY);
  const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
  const dateNum = String(d.getDate()).padStart(2, "0");

  const showCoachMark = !before && !state.formsCoachSeen;

  const openTab = (k: TabKey) => {
    setTab(k);
    if (k === "forms" && !state.formsCoachSeen) update({ formsCoachSeen: true });
  };

  // WAI-ARIA tabs pattern: Left/Right move between tabs, Home/End jump to the ends.
  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = tabs.length - 1;
    const next =
      e.key === "ArrowRight" ? (i === last ? 0 : i + 1)
      : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (next < 0) return;
    e.preventDefault();
    openTab(tabs[next]);
    document.getElementById(`todo-tab-btn-${tabs[next]}`)?.focus();
  };

  const snooze = () => {
    update({ bannerSnoozed: true });
    show({ message: "Okay, we'll remind you tomorrow.", undo: () => update({ bannerSnoozed: false }) });
  };

  return (
    <Panel
      data-testid="todo-panel"
      aria-label="To Do List"
      className={cn("flex min-h-0 flex-col py-3", className)}
    >
      {/* Header: amber date badge · "To Do List" · ⓘ Why this order? */}
      <div className="relative flex items-center gap-3 px-4 pb-3">
        <div className="flex flex-col items-center rounded-md bg-accent px-2.5 py-[5px] leading-none text-[#030303]">
          <span className="text-[10px]">{dayName}</span>
          <span className="mt-0.5 text-[13.6px] font-semibold">{dateNum}</span>
        </div>
        <h2 className="text-base font-medium text-text-1">To Do List</h2>
        {!before ? (
          <span className="relative">
            <Popover
              label="Why this order?"
              align="end"
              trigger={({ open, toggle, id }) => (
                <button
                  type="button"
                  onClick={toggle}
                  aria-expanded={open}
                  aria-controls={id}
                  aria-label="Why this order?"
                  data-testid="todo-why-order"
                  className="rounded-full p-1 text-text-4 hover:bg-chip hover:text-text-1"
                >
                  <Info size={16} strokeWidth={1.5} />
                </button>
              )}
            >
              <p className="mb-1.5 text-sm font-medium text-text-1">Why this order?</p>
              <p className="text-[13px] leading-[1.5] text-text-3">{RANK_RULE}</p>
            </Popover>
            <JudgePin id="ranking" className="-right-6 -top-2" align="end" />
          </span>
        ) : (
          <Info size={16} strokeWidth={1.5} className="text-text-4" aria-hidden />
        )}
      </div>

      {/* Slim, non-blocking banner (replaces the blocking "Action Required" modal) */}
      {showBanner && (
        <div className="relative px-4 pb-3">
          <div
            data-testid="forms-banner"
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-md border-[0.8px] border-line-3 bg-accent-08 px-3 py-2 text-xs text-text-3"
          >
            <ClipboardCheck size={14} strokeWidth={1.5} className="shrink-0 text-accent" aria-hidden />
            <span className="min-w-0 flex-1">
              {reqOpen.length} required form{reqOpen.length === 1 ? "" : "s"} due this week ·{" "}
              <button
                type="button"
                onClick={() => openTab("forms")}
                className="rounded-sm font-medium text-accent underline-offset-2 hover:underline"
              >
                Open Forms
              </button>
            </span>
            <button
              type="button"
              onClick={snooze}
              data-testid="forms-banner-snooze"
              className="flex items-center gap-1 rounded-sm text-text-5 hover:text-text-1"
            >
              <X size={12} strokeWidth={1.75} aria-hidden />
              Remind me tomorrow
            </button>
          </div>
          <JudgePin id="banner" className="-top-2 left-2" />
        </div>
      )}

      {/* Tabs */}
      <div role="tablist" aria-label="To-do lists" className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-3 pt-3">
        {tabs.map((k, i) => (
          <span key={k} className="relative shrink-0">
            <TabPill
              testId={`todo-tab-${k}`}
              active={tab === k}
              count={counts[k]}
              onClick={() => openTab(k)}
              onKeyDown={(e) => onTabKey(e, i)}
              isNew={k === "forms"}
              id={`todo-tab-btn-${k}`}
              controls={`todo-tabpanel-${k}`}
            >
              {TAB_LABEL[k]}
            </TabPill>
            {PIN_FOR_TAB[k] && <JudgePin id={PIN_FOR_TAB[k]!} className="-left-2 -top-2" />}
          </span>
        ))}
      </div>

      {/* One-time coach mark for the new Forms tab (Nielsen #10) */}
      {showCoachMark && (
        <div
          data-testid="forms-coach-mark"
          className="mx-4 mb-3 flex items-center gap-2 rounded-md border-[0.8px] border-line-3 bg-accent-08 px-3 py-2 text-xs text-text-3"
        >
          <Sparkles size={14} strokeWidth={1.5} className="shrink-0 text-accent" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="font-medium text-text-1">All forms now live here.</span> Required, optional and feedback forms, in one tab.
          </span>
          <button
            type="button"
            onClick={() => update({ formsCoachSeen: true })}
            data-testid="forms-coach-mark-dismiss"
            className="shrink-0 rounded-sm font-medium text-accent hover:underline"
          >
            Got it
          </button>
        </div>
      )}

      {/* List */}
      <div
        role="tabpanel"
        id={`todo-tabpanel-${tab}`}
        aria-labelledby={`todo-tab-btn-${tab}`}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pb-1"
      >
        {before ? <BeforeList tab={tab} /> : <AfterList tab={tab} setTab={openTab} today={today} upcoming={upcoming} overdue={overdue} />}
      </div>
    </Panel>
  );
}

/* ---------------- Coach Today lists ---------------- */

function AfterList({
  tab,
  setTab,
  today,
  upcoming,
  overdue,
}: {
  tab: TabKey;
  setTab: (t: TabKey) => void;
  today: DerivedTask[];
  upcoming: DerivedTask[];
  overdue: DerivedTask[];
}) {
  const { state } = useApp();
  const [archOpen, setArchOpen] = useState(false);

  if (tab === "today") {
    if (today.length === 0) return <EmptyState title="Nothing due today" hint="Check Upcoming for what's next." />;
    return (
      <>
        {today.map((d) => (
          <TaskCard key={d.task.id} d={d} />
        ))}
      </>
    );
  }

  if (tab === "upcoming") {
    const inClass = tasksIn(state, "in-class");
    return (
      <>
        {upcoming.length === 0 && <EmptyState title="Nothing coming up" />}
        {upcoming.map((d) => (
          <TaskCard key={d.task.id} d={d} />
        ))}
        {inClass.map((d) => (
          <QuietLine key={d.task.id} icon={Users} testId={`task-quiet-${d.task.id}`}>
            <span className="text-text-3">
              {d.task.course} · {d.task.title}
            </span>
            <span className="mt-1 flex flex-wrap items-center gap-2">
              Graded in class: nothing to upload
              {weightText(d.task) && <SoftTag>{weightText(d.task)}</SoftTag>}
            </span>
          </QuietLine>
        ))}
      </>
    );
  }

  if (tab === "overdue") {
    const pending = tasksIn(state, "pending-result");
    const archived = tasksIn(state, "archived");
    return (
      <>
        {overdue.length === 0 && <EmptyState title="Nothing overdue" hint="Nice. Everything graded is in on time." />}
        {overdue.map((d) => (
          <TaskCard key={d.task.id} d={d} />
        ))}
        {pending.map((d) => (
          <QuietLine key={d.task.id} icon={Info} testId={`task-quiet-${d.task.id}`}>
            <span className="text-text-3">{d.task.title}</span> · Taken in class: result pending
          </QuietLine>
        ))}
        {archived.length > 0 && (
          <div className="rounded-md border-[0.8px] border-line-2">
            <button
              type="button"
              aria-expanded={archOpen}
              onClick={() => setArchOpen((o) => !o)}
              data-testid="archived-toggle"
              className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-xs text-text-4 hover:text-text-1"
            >
              <Archive size={14} strokeWidth={1.5} className="text-text-5" aria-hidden />
              <span className="flex-1">Archived from Term 2 ({archived.length})</span>
              <ChevronDown size={14} strokeWidth={1.5} className={cn("transition-transform", archOpen && "rotate-180")} aria-hidden />
            </button>
            {archOpen && (
              <ul className="flex flex-col gap-1.5 px-3 pb-3" data-testid="archived-list">
                {archived.map((d) => (
                  <li key={d.task.id} className="text-xs leading-[1.4] text-text-5">
                    <span className="text-text-4">{d.task.title}</span> · {d.task.course.replace(" (Term 2)", "")} ·{" "}
                    {d.task.graded ? "Already graded" : "Challenge closed"}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </>
    );
  }

  if (tab === "forms") return <FormsList variant="panel" />;

  if (tab === "feedback") {
    return (
      <EmptyState
        title="Feedback forms now live in Forms"
        hint="Course, session and event feedback are all in one place, with required ones on top."
        action={
          <Button size="sm" variant="primary" onClick={() => setTab("forms")}>
            Open Forms
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      title="No open concerns"
      hint="Marked absent for a class you attended? Open that class from the Today strip and choose “Raise attendance concern”."
    />
  );
}

function TaskCard({ d }: { d: DerivedTask }) {
  const { state } = useApp();
  const { task } = d;
  const team = teamById(task.teamId);
  const w = weightText(task);

  let status: React.ReactNode;
  if (d.done && d.submission) {
    const who = d.via === "you" ? "Submitted by you" : `Submitted by ${firstName(d.submission.by)} · counts for you`;
    status = (
      <DueChip tone="done" className="font-medium">
        {who}
      </DueChip>
    );
  } else if (task.dueDay) {
    status = <DueChip tone={d.bucket === "overdue" ? "overdue" : "neutral"}>{dueLabel(task.dueDay, task.dueTime)}</DueChip>;
  }

  const isTeam = task.id === "dm-group-1";

  return (
    <div className="relative">
      <ListCard
        testId={`task-card-${task.id}`}
        href={`/assignments/${task.id}`}
        type={task.type}
        course={task.course}
        title={task.title}
        chips={
          <>
            {status}
            {w && <SoftTag>{w}</SoftTag>}
          </>
        }
        footer={
          <>
            {d.done && d.via === "claim" && <p className="text-xs text-text-5">Linked via team claim</p>}
            {d.done && d.via !== "you" && d.submission && (
              <p className="text-xs text-text-5">
                {d.submission.file} · {d.submission.at}
                {d.teamName ? ` · ${d.teamName}` : ""}
              </p>
            )}
            {!d.done && isTeam && state.dmMode === "sheet-unclaimed" && (
              <p className="flex items-center gap-1.5 text-xs text-text-5">
                <Users size={13} strokeWidth={1.5} aria-hidden />
                Teammate already submitted? Open it and choose “My teammate already submitted”.
              </p>
            )}
            {!d.done && task.mode === "group" && team && !(isTeam && state.dmMode === "sheet-unclaimed") && (
              <p className="flex items-center gap-1.5 text-xs text-text-5">
                <Users size={13} strokeWidth={1.5} aria-hidden />
                Team of {team.members.length} · any member can upload, it counts for everyone
              </p>
            )}
          </>
        }
      />
      {isTeam && <JudgePin id="team-card" className="-right-2 -top-2" align="end" />}
    </div>
  );
}

/* ---------------- Current Coach replay ---------------- */

function BeforeList({ tab }: { tab: TabKey }) {
  const list: BeforeItem[] =
    tab === "today" ? BEFORE_TODAY : tab === "upcoming" ? BEFORE_UPCOMING : tab === "overdue" ? BEFORE_OVERDUE : tab === "feedback" ? BEFORE_FEEDBACK : [];
  if (list.length === 0) return <EmptyState title="No Data To Show" />;
  return (
    <>
      {list.map((b) => (
        <ListCard
          key={b.id}
          testId={`task-card-${b.id}`}
          type={b.type}
          course={b.course || undefined}
          title={b.title}
          chips={<DueChip tone={b.red ? "overdue" : "neutral"}>{b.chip}</DueChip>}
        />
      ))}
    </>
  );
}
