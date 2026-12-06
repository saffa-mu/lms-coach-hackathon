"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, ClipboardList, FileText, Search } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { TASKS } from "@/data/tasks";
import { FORMS } from "@/data/forms";
import { EVENTS } from "@/data/sessions";
import { fmtDayLong, fmtTime } from "@/lib/dates";
import { cn } from "@/lib/cn";

type Hit = { id: string; group: "Tasks" | "Forms" | "Sessions"; label: string; meta: string; href: string };

const INDEX: Hit[] = [
  ...TASKS.filter((t) => t.term === "Term 3").map<Hit>((t) => ({
    id: t.id, group: "Tasks", label: t.title, meta: t.course, href: `/assignments/${t.id}`,
  })),
  ...FORMS.filter((f) => f.audience !== "not-attended").map<Hit>((f) => ({
    id: f.id, group: "Forms", label: f.title, meta: f.required ? "Required form" : "Optional form", href: "/forms",
  })),
  ...EVENTS.filter((e) => e.kind === "session" && e.subtitle && !e.subtitle.startsWith("Session ·")).map<Hit>((e) => ({
    id: e.id, group: "Sessions", label: e.subtitle ?? e.title, meta: `${e.title} · ${fmtDayLong(e.date)}, ${fmtTime(e.start)}`, href: `/sessions/${e.id}`,
  })),
];

const ICON = { Tasks: ClipboardList, Forms: FileText, Sessions: CalendarDays };

/** ⌘K / Ctrl+K quick find over tasks, forms and sessions (P2). */
export function QuickFind({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const router = useRouter();

  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    const list = s ? INDEX.filter((h) => `${h.label} ${h.meta}`.toLowerCase().includes(s)) : INDEX.slice(0, 8);
    return list.slice(0, 10);
  }, [q]);

  const go = (h: Hit) => {
    onClose();
    setQ("");
    router.push(h.href);
  };

  return (
    <Dialog open={open} onClose={() => { onClose(); setQ(""); }} title="Quick find" className="max-w-[560px]">
      <div className="flex items-center gap-2 rounded-lg border-[0.8px] border-line-3 bg-card px-3">
        <Search size={16} className="text-text-5" aria-hidden />
        <input
          autoFocus
          value={q}
          onChange={(e) => { setQ(e.target.value); setCursor(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setCursor((c) => Math.min(c + 1, hits.length - 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)); }
            if (e.key === "Enter" && hits[cursor]) go(hits[cursor]);
          }}
          placeholder="Search tasks, forms and sessions"
          aria-label="Search tasks, forms and sessions"
          className="h-11 flex-1 bg-transparent text-sm text-text-1 placeholder:text-text-6 focus:outline-none"
        />
      </div>
      <ul className="mt-3 max-h-[320px] space-y-1 overflow-auto" role="listbox" aria-label="Results">
        {hits.length === 0 && <li className="px-2 py-6 text-center text-sm text-text-5">Nothing matches “{q}”. Try a course name, like “Product Growth”.</li>}
        {hits.map((h, i) => {
          const Icon = ICON[h.group];
          return (
            <li key={`${h.group}-${h.id}`} role="option" aria-selected={i === cursor}>
              <button
                type="button"
                onMouseEnter={() => setCursor(i)}
                onClick={() => go(h)}
                className={cn("flex w-full items-center gap-3 rounded-md px-2 py-2 text-left", i === cursor ? "bg-accent-08" : "hover:bg-card")}
              >
                <Icon size={16} className={i === cursor ? "text-accent" : "text-text-5"} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] text-text-2">{h.label}</span>
                  <span className="block truncate text-xs text-text-5">{h.meta}</span>
                </span>
                <span className="text-[10px] text-text-6">{h.group}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-text-5">↑ ↓ to move · Enter to open · Esc to close</p>
    </Dialog>
  );
}
