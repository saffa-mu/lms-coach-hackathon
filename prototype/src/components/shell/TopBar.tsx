"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Globe, Menu, ScanFace, Search, UserRoundCog } from "lucide-react";
import { useApp } from "@/lib/store";
import { DEMO_LABEL, STUDENT } from "@/data/clock";
import { UNREAD_TOTAL } from "@/data/notifications";
import { Segmented } from "@/components/ui/controls";
import { Avatar } from "@/components/ui/chips";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";

const TITLES: [RegExp, string][] = [
  [/^\/$/, "Dashboard"],
  [/^\/schedule/, "Schedule"],
  [/^\/forms/, "Forms"],
  [/^\/assignments/, "Assignments"],
  [/^\/courses/, "Courses"],
  [/^\/sessions/, "Class Hub"],
  [/^\/notifications/, "Notifications"],
  [/^\/pitch/, "Coach Today"],
];

export function pageTitle(pathname: string) {
  return TITLES.find(([re]) => re.test(pathname))?.[1] ?? "Coach";
}

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-md" aria-label="Coach home">
      <span className="text-[22px] font-bold tracking-[-0.02em] text-text-1">Coach</span>
      <span className="rounded-full border-[0.8px] border-accent px-2 py-[3px] text-[10px] font-medium leading-none text-accent">
        Concept prototype
      </span>
    </Link>
  );
}

/** Top bar: height 82, --bg, padding 18px 15px 10px 20px (desktop); compact on mobile. */
export function TopBar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  const { state, update } = useApp();
  const pathname = usePathname();
  const before = state.mode === "before";
  const badge = before ? UNREAD_TOTAL : 3;

  const judgeToggle = (
    <button
      type="button"
      role="switch"
      aria-checked={state.judge}
      onClick={() => update({ judge: !state.judge, ...(state.judge ? { mode: "after" as const } : {}) })}
      data-testid="judge-toggle"
      className={cn(
        "flex h-9 items-center gap-2 rounded-full border-[0.8px] px-3 text-xs font-medium",
        state.judge ? "border-accent bg-accent-08 text-accent" : "border-line-4 text-text-4 hover:text-text-1",
      )}
    >
      <span className={cn("relative h-4 w-7 rounded-full transition-colors", state.judge ? "bg-accent" : "bg-line-4")}>
        <span className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-black transition-all", state.judge ? "left-3.5" : "left-0.5")} />
      </span>
      Judge notes <kbd className="hidden rounded bg-inset px-1 text-[10px] text-text-5 lg:inline">J</kbd>
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-bg">
      {/* Desktop */}
      <div className="hidden h-[82px] items-center justify-between gap-4 pb-[10px] pl-5 pr-[15px] pt-[18px] md:flex">
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Open menu" onClick={onMenu} className="rounded-md p-1.5 text-text-1 hover:bg-chip">
            <Menu size={20} strokeWidth={1.5} />
          </button>
          <Wordmark />
        </div>

        <div className="flex items-center gap-3">
          {state.judge && (
            <div className="flex items-center gap-3" data-testid="judge-bar">
              <span className="hidden text-[11px] text-text-5 xl:inline">{DEMO_LABEL}</span>
              <Segmented
                label="Compare"
                value={state.mode}
                onChange={(m) => update({ mode: m })}
                options={[
                  { value: "before", label: "Current Coach" },
                  { value: "after", label: "Coach Today" },
                ]}
              />
            </div>
          )}
          {judgeToggle}
          <button
            type="button"
            onClick={onSearch}
            className="hidden h-10 w-[250px] shrink-0 items-center gap-2 rounded-full border-[0.8px] border-line-3 px-3 text-left text-xs text-text-6 hover:border-line-4 lg:flex"
            aria-label="Search (Ctrl+K)"
          >
            <Search size={18} strokeWidth={1.5} className="text-text-1" />
            <span className="flex-1 whitespace-nowrap">Type to search...</span>
            <span className="text-[10px] text-text-5">⌘K |</span>
            <kbd className="rounded border-[0.8px] border-line-4 px-1 text-[9px] text-text-5">CTRL</kbd>
            <span className="text-[10px] text-text-5">+ K</span>
          </button>
          <IconBtn label="Language"><Globe size={18} strokeWidth={1.5} /></IconBtn>
          <Tooltip label={before ? `${UNREAD_TOTAL} unread` : `3 need you today · ${UNREAD_TOTAL} unread`} side="bottom">
            <Link href="/notifications" aria-label={`Notifications: ${badge} ${before ? "unread" : "need you today"}`} className="relative flex h-9 w-9 items-center justify-center rounded-md text-text-1 hover:bg-chip">
              <Bell size={18} strokeWidth={1.5} />
              <span className="absolute -right-0.5 -top-0.5 min-w-[16px] rounded-full bg-accent px-1 text-center text-[9px] font-bold leading-[16px] text-black">{badge}</span>
            </Link>
          </Tooltip>
          <IconBtn label="Attendance scan"><ScanFace size={18} strokeWidth={1.5} /></IconBtn>
          <IconBtn label="Account settings"><UserRoundCog size={18} strokeWidth={1.5} /></IconBtn>
          <Avatar name={STUDENT.fullName} size={30} />
        </div>
      </div>

      {/* Mobile: hamburger · centred title · bell; full-width search below */}
      <div className="md:hidden">
        <div className="relative flex h-14 items-center justify-between px-3">
          <button type="button" aria-label="Open menu" onClick={onMenu} className="rounded-md p-1.5 text-text-1">
            <Menu size={22} strokeWidth={1.5} />
          </button>
          <span className="absolute left-1/2 -translate-x-1/2 text-base font-medium text-text-1">{pageTitle(pathname)}</span>
          <Link href="/notifications" aria-label={`Notifications: ${badge}`} className="relative p-1.5 text-text-1">
            <Bell size={22} strokeWidth={1.5} />
            <span className="absolute -right-0.5 -top-0.5 min-w-[16px] rounded-full bg-accent px-1 text-center text-[9px] font-bold leading-[16px] text-black">{badge}</span>
          </Link>
        </div>
        <div className="flex items-center gap-2 px-3 pb-3">
          <button
            type="button"
            onClick={onSearch}
            className="flex h-10 flex-1 items-center gap-2 rounded-lg border-[0.8px] border-line-2 bg-[#0A0A0A] px-3 text-left text-xs text-text-6"
          >
            <Search size={16} className="text-text-1" /> Search for anything...
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={state.judge}
            aria-label="Judge notes"
            onClick={() => update({ judge: !state.judge, ...(state.judge ? { mode: "after" as const } : {}) })}
            className={cn("h-10 rounded-lg border-[0.8px] px-2.5 text-[11px] font-medium", state.judge ? "border-accent text-accent" : "border-line-3 text-text-5")}
          >
            Judge
          </button>
        </div>
        {state.judge && (
          <div className="flex justify-center px-3 pb-3">
            <Segmented
              label="Compare"
              value={state.mode}
              onChange={(m) => update({ mode: m })}
              options={[
                { value: "before", label: "Current Coach" },
                { value: "after", label: "Coach Today" },
              ]}
            />
          </div>
        )}
      </div>
    </header>
  );
}

function IconBtn({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip label={label} side="bottom">
      <span aria-label={label} role="img" className="flex h-9 w-9 items-center justify-center rounded-md text-text-1">
        {children}
      </span>
    </Tooltip>
  );
}
