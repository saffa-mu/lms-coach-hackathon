import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Clock } from "lucide-react";
import { COURSES } from "@/data/courses";
import { DEMO_TODAY } from "@/data/clock";
import { EVENTS } from "@/data/sessions";
import { fmtDayLong, fmtTime } from "@/lib/dates";

export const metadata: Metadata = { title: "My Courses · Coach Today" };

function nextSession(code: string) {
  return EVENTS.filter((e) => e.courseCode === code && e.date >= DEMO_TODAY && (e.kind === "session" || e.kind === "assessment")).sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  )[0];
}

export default function CoursesPage() {
  return (
    <div className="flex flex-col gap-4 py-4">
      <div>
        <h1 className="text-lg font-medium text-text-1">My Courses</h1>
        <p className="mt-1 text-xs text-text-5">Term 3 · {COURSES.length} ongoing courses</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="course-list">
        {COURSES.map((c) => {
          const next = nextSession(c.code);
          return (
            <li key={c.code}>
              <Link
                href={`/courses/${c.code}`}
                data-testid={`course-card-${c.code}`}
                className="group flex h-full flex-col gap-2 rounded-lg border-[0.8px] border-transparent bg-card p-4 transition-colors hover:border-line-3"
              >
                <span className="text-xs text-text-5">{c.code}</span>
                <span className="flex items-center justify-between gap-2 text-sm font-medium text-text-2">
                  {c.name}
                  <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-text-5 group-hover:text-accent" aria-hidden />
                </span>
                <span className="text-xs text-text-5">{c.faculty}</span>
                {next && (
                  <span className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-[20px] bg-chip px-3 py-1.5 text-xs leading-none text-text-3">
                    <Clock size={13} strokeWidth={1.75} aria-hidden />
                    Next: {next.date === DEMO_TODAY ? "Today" : fmtDayLong(next.date)} · {fmtTime(next.start)}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
