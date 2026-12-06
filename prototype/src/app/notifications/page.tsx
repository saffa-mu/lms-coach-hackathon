"use client";

import { useState } from "react";
import Link from "next/link";
import { BellRing, BookOpen, ChevronDown, GraduationCap, Megaphone, Zap, type LucideIcon } from "lucide-react";
import { useApp, toggleIn } from "@/lib/store";
import { useToast } from "@/components/ui/toast";
import { FilterChip, Panel } from "@/components/ui/controls";
import { SoftTag } from "@/components/ui/chips";
import { JudgePin } from "@/components/shell/JudgePin";
import { BEFORE_NOTIFS, NOTIFS, NOTIF_SECTIONS, UNREAD_TOTAL, type NotifSection } from "@/data/notifications";
import { cn } from "@/lib/cn";

const ICONS: Record<NotifSection, LucideIcon> = { act: Zap, grades: GraduationCap, classes: BookOpen, campus: Megaphone };

type Filter = "all" | NotifSection;

export default function NotificationsPage() {
  const { state, update } = useApp();
  const { show } = useToast();
  const [filter, setFilter] = useState<Filter>("all");
  const [campusOpen, setCampusOpen] = useState(false);

  if (state.mode === "before") return <BeforeFeed />;

  const sections = NOTIF_SECTIONS.filter((s) => filter === "all" || s.id === filter);
  const needYou = NOTIFS.filter((n) => n.section === "act" && !state.readSections.includes("act")).length;

  return (
    <div className="mx-auto max-w-[920px] py-4">
      <div className="relative mb-4 flex flex-wrap items-end justify-between gap-4">
        <JudgePin id="notifications" className="-left-3 -top-3" />
        <div>
          <h1 className="text-xl font-medium text-text-1">Notifications</h1>
          <p className="mt-1.5 text-sm text-text-4" data-testid="notif-stat">
            {UNREAD_TOTAL} unread <span className="text-text-6">→</span>{" "}
            <span className="font-medium text-accent">{needYou} need you today</span>
          </p>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-lg border-[0.8px] border-line-3 bg-card px-3 py-2 text-xs text-text-3">
          <span>
            Daily digest at 8:00 AM
            <span className="block text-[11px] text-text-5">One summary instead of a ping per update</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={state.digest}
            onChange={(e) => {
              update({ digest: e.target.checked });
              show({
                message: e.target.checked ? "Daily digest on: one summary at 8:00 AM." : "Daily digest off.",
                undo: () => update({ digest: !e.target.checked }),
              });
            }}
            className="h-4 w-4 accent-[var(--accent)]"
            data-testid="digest-toggle"
          />
        </label>
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
        <FilterChip active={filter === "all"} onClick={() => setFilter("all")} icon={BellRing}>All</FilterChip>
        {NOTIF_SECTIONS.map((s) => (
          <FilterChip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)} icon={ICONS[s.id]}>
            {s.title} ({NOTIFS.filter((n) => n.section === s.id).length})
          </FilterChip>
        ))}
      </div>

      <div className="space-y-3">
        {sections.map((sec) => {
          const items = NOTIFS.filter((n) => n.section === sec.id);
          const read = state.readSections.includes(sec.id);
          const collapsed = sec.id === "campus" && !campusOpen && filter === "all";
          const Icon = ICONS[sec.id];
          return (
            <Panel key={sec.id} className="p-4" aria-labelledby={`sec-${sec.id}`} data-testid={`notif-section-${sec.id}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Icon size={16} className={sec.id === "act" ? "text-accent" : "text-text-5"} aria-hidden />
                  <h2 id={`sec-${sec.id}`} className="text-base font-medium text-text-1">
                    {sec.title} <span className="text-text-5">({items.length})</span>
                  </h2>
                  {read ? <span className="text-xs text-text-5">All read</span> : <span className="h-2 w-2 rounded-full bg-accent" aria-label="Unread" />}
                </div>
                <div className="flex items-center gap-2">
                  {sec.id === "campus" && filter === "all" && (
                    <button
                      type="button"
                      aria-expanded={campusOpen}
                      onClick={() => setCampusOpen((o) => !o)}
                      className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-text-4 hover:bg-chip"
                    >
                      {campusOpen ? "Collapse" : "Show"} <ChevronDown size={14} className={cn("transition-transform", campusOpen && "rotate-180")} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      update((s) => ({ readSections: toggleIn(s.readSections, sec.id) }));
                      show({
                        message: read ? `${sec.title} marked as unread.` : `${sec.title} marked as read.`,
                        undo: () => update((s) => ({ readSections: toggleIn(s.readSections, sec.id) })),
                      });
                    }}
                    className="rounded-md px-2 py-1 text-xs font-medium text-accent hover:bg-accent-10"
                  >
                    {read ? "Mark as unread" : "Mark section as read"}
                  </button>
                </div>
              </div>
              <p className="mt-1 text-xs text-text-5">{sec.hint}</p>
              {!collapsed && (
                <ul className="mt-3 space-y-2">
                  {items.map((n) => {
                    const body = (
                      <div className={cn("rounded-md bg-card p-3", read && "opacity-70")}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span
                              className={cn(
                                "mb-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium text-black",
                                sec.id === "campus" ? (n.tag === "Event" ? "bg-notif-event" : "bg-notif-feed") : "bg-accent",
                              )}
                            >
                              {n.tag}
                            </span>
                            <p className="text-sm font-medium text-text-2">{n.title}</p>
                            {n.body && <p className="mt-1 text-xs text-text-5">{n.body}</p>}
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <span className="text-[11px] text-text-5">{n.time}</span>
                            {n.merged && <SoftTag title="Duplicates merged into one card">{n.merged} updates merged</SoftTag>}
                          </div>
                        </div>
                      </div>
                    );
                    return <li key={n.id}>{n.href ? <Link href={n.href} className="block rounded-md hover:ring-1 hover:ring-line-4">{body}</Link> : body}</li>;
                  })}
                </ul>
              )}
              {collapsed && <p className="mt-3 text-xs text-text-5">{items.length} updates hidden. Nothing here needs you.</p>}
            </Panel>
          );
        })}
      </div>
    </div>
  );
}

function BeforeFeed() {
  return (
    <div className="mx-auto max-w-[720px] py-4">
      <h1 className="text-xl font-medium text-text-1">Notifications</h1>
      <p className="mt-1.5 text-sm text-text-4">{UNREAD_TOTAL} unread</p>
      <ul className="mt-4 space-y-2">
        {Array.from({ length: 3 }).flatMap((_, k) =>
          BEFORE_NOTIFS.map((n, i) => (
            <li key={`${k}-${i}`} className="rounded-md bg-card p-3">
              <span className="mb-1.5 inline-block rounded bg-notif-feed px-1.5 py-0.5 text-[10px] font-medium text-black">{n.tag}</span>
              <p className="text-sm text-text-2">{n.title}</p>
              <p className="mt-1 text-[11px] text-text-5">{n.time}</p>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
