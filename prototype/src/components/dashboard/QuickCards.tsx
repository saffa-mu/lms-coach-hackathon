"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Briefcase, CalendarCheck, Eye, MessageSquare, Sparkles } from "lucide-react";
import { STUDENT } from "@/data/clock";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";

/** Row 1 quick cards, as on the current Coach dashboard (reference 02). Desktop only. */
export function QuickCards({ className }: { className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-3 lg:grid-cols-3", className)}>
      <AttendanceCard />
      <div className="grid grid-cols-2 gap-3">
        <LinkCard href="/courses" icon={BookOpen} label="My Courses" />
        <MessagesCard />
        <LectureLensCard />
      </div>
      <CareerCoachCard />
    </div>
  );
}

function AttendanceCard() {
  const pct = STUDENT.attendance;
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <section
      aria-label="Attendance"
      className="relative flex h-[112px] items-center gap-4 overflow-hidden rounded-lg bg-panel px-4"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-lg border-[0.8px] border-line-3 bg-card text-text-3">
        <CalendarCheck size={18} strokeWidth={1.5} aria-hidden />
      </span>
      <div className="flex flex-col gap-2">
        <p className="flex items-center gap-1.5 text-xs font-medium tracking-[0.04em] text-text-4">
          ATTENDANCE <Eye size={13} strokeWidth={1.5} aria-hidden />
        </p>
        <span className="w-fit rounded-md bg-[rgba(0,193,160,0.14)] px-2.5 py-1 text-[11px] font-semibold text-success">
          KEEP IT UP
        </span>
      </div>
      <div className="relative ml-auto mr-2 h-[84px] w-[84px] shrink-0" role="img" aria-label={`Overall attendance ${pct}%`}>
        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
          <circle cx="40" cy="40" r={r} fill="none" stroke="var(--line-2)" strokeWidth="6" />
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke="var(--success)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
          />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="text-[10px] text-text-5">Overall</span>
          <span className="mt-1 text-base font-semibold text-text-1">{pct}%</span>
        </span>
      </div>
      <span className="absolute right-0 top-0 rounded-bl-md bg-accent px-2 py-[3px] text-[10px] font-semibold text-black">
        {STUDENT.term.toUpperCase()}
      </span>
    </section>
  );
}

function LinkCard({ href, icon: Icon, label }: { href: string; icon: typeof BookOpen; label: string }) {
  return (
    <Link
      href={href}
      className="flex h-[50px] items-center gap-2 rounded-lg bg-panel px-3 text-xs font-medium text-text-2 transition-colors hover:bg-[#232323]"
    >
      <Icon size={16} strokeWidth={1.5} aria-hidden />
      <span className="flex-1">{label}</span>
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

function MessagesCard() {
  const { show } = useToast();
  return (
    <button
      type="button"
      onClick={() => show({ message: "Messages aren't part of this prototype." })}
      className="flex h-[50px] items-center gap-2 rounded-lg bg-panel px-3 text-left text-xs font-medium text-text-2 transition-colors hover:bg-[#232323]"
    >
      <MessageSquare size={16} strokeWidth={1.5} aria-hidden />
      <span className="flex-1">Messages</span>
      <ArrowRight size={16} strokeWidth={1.5} aria-hidden />
    </button>
  );
}

function LectureLensCard() {
  return (
    <Link
      href="/sessions/pg-s6#notes"
      className="col-span-2 flex h-[50px] items-center gap-2 rounded-lg bg-panel px-3 transition-colors hover:bg-[#232323]"
    >
      <Sparkles size={16} strokeWidth={1.5} className="text-text-2" aria-hidden />
      <span className="flex flex-1 flex-col gap-1 leading-none">
        <span className="text-xs font-medium text-text-2">
          Lecture Lens <span className="font-normal italic text-text-5">· Powered by AI</span>
        </span>
        <span className="text-[9px] tracking-[0.12em] text-text-5">NOTES | TRANSCRIPTS | QUIZZES</span>
      </span>
      <ArrowRight size={16} strokeWidth={1.5} className="text-text-2" aria-hidden />
    </Link>
  );
}

/** Career Coach banner. No images: a quiet dark card with Coach's amber CTA. */
export function CareerCoachCard({ className }: { className?: string }) {
  const { show } = useToast();
  return (
    <section
      aria-label="Career Coach"
      className={cn(
        "relative flex h-[112px] flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border-[0.8px] border-line-2 bg-[#141414] px-4",
        className,
      )}
    >
      <Briefcase size={64} strokeWidth={1} className="pointer-events-none absolute -left-3 bottom-[-14px] text-line-3" aria-hidden />
      <p className="relative text-sm font-medium text-text-1">Your gateway from classroom to career</p>
      <button
        type="button"
        onClick={() => show({ message: "Career Coach isn't part of this prototype." })}
        className="relative flex h-8 items-center gap-2 rounded-full bg-accent px-4 text-xs font-medium text-black hover:bg-[#f5c97f]"
      >
        <Briefcase size={14} strokeWidth={1.75} aria-hidden />
        Explore Career Coach
      </button>
    </section>
  );
}
