"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MapPin } from "lucide-react";
import { courseByCode } from "@/data/courses";
import { DEMO_TODAY } from "@/data/clock";
import { EVENTS } from "@/data/sessions";
import { SoftTag } from "@/components/ui/chips";
import { fmtDayLong } from "@/lib/dates";
import { cn } from "@/lib/cn";
import { describeScheduleHref, isScheduleFrom, timeRange } from "@/components/calendar/model";

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

const crumbCls = "inline-flex w-fit items-center gap-1.5 rounded-md py-1 text-sm text-text-4 hover:text-accent";

/** Breadcrumb: back to the exact schedule view the student came from, else to the dashboard or all courses. */
function Breadcrumb({ from }: { from: string | null }) {
  if (isScheduleFrom(from)) {
    const label = describeScheduleHref(from);
    return (
      <Link href={from} data-testid="back-to-schedule" className={crumbCls}>
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        Back to Schedule{label ? ` · ${label}` : ""}
      </Link>
    );
  }
  if (from === "/") {
    return (
      <Link href="/" data-testid="back-link" className={crumbCls}>
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        Back to Dashboard
      </Link>
    );
  }
  return (
    <Link href="/courses" data-testid="back-link" className={crumbCls}>
      <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
      All courses
    </Link>
  );
}

export function CourseDetail() {
  const params = useParams<{ code: string }>();
  const from = useSearchParams().get("from");
  const raw = safeDecode(typeof params.code === "string" ? params.code : "");
  const course = courseByCode(raw);

  if (!course) {
    return (
      <div className="flex flex-col gap-4">
        <Breadcrumb from={from} />
        <section className="rounded-lg bg-panel p-6" data-testid="course-not-found">
          <h1 className="text-base font-medium text-text-1">We couldn&apos;t find that course</h1>
          <p className="mt-2 text-sm text-text-4">
            There&apos;s no course with the code &ldquo;{raw}&rdquo; in your Term 3 list. It may have been renamed or the link is
            mistyped.
          </p>
          <Link href="/courses" className="mt-4 inline-flex rounded-lg bg-accent px-4 py-2.5 text-[13px] font-medium text-black hover:bg-[#f5c97f]">
            See all my courses
          </Link>
        </section>
      </div>
    );
  }

  const sessions = EVENTS.filter((e) => e.courseCode === course.code && e.date >= DEMO_TODAY).sort(
    (a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start),
  );

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb from={from} />

      <section className="rounded-lg bg-panel p-4 md:p-5">
        <h1 className="text-base font-medium text-text-1" data-testid="course-title">
          {course.code} | {course.name}
        </h1>
        <p className="mt-1.5 text-xs text-text-5">{course.faculty} · Term 3</p>
      </section>

      <section className="rounded-lg bg-panel p-4 md:p-5" aria-labelledby="upcoming-h">
        <h2 id="upcoming-h" className="mb-3 text-base font-medium text-text-1">
          Upcoming sessions <span className="text-text-5">({sessions.length})</span>
        </h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-text-4">No more sessions scheduled this term.</p>
        ) : (
          <ul className="flex flex-col gap-2" data-testid="course-sessions">
            {sessions.map((s) => {
              const isToday = s.date === DEMO_TODAY;
              return (
                <li key={s.id} className="flex flex-col gap-2 rounded-md bg-card p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-[20px] px-3 py-1.5 text-xs leading-none",
                        isToday ? "bg-accent font-medium text-black" : "bg-chip text-text-3",
                      )}
                    >
                      <CalendarDays size={13} strokeWidth={1.75} aria-hidden />
                      {isToday ? "Today" : fmtDayLong(s.date)}
                    </span>
                    {s.kind === "assessment" && <span className="text-xs font-semibold text-type-metrics">Assessment</span>}
                    {s.weightTag && <SoftTag>{s.weightTag}</SoftTag>}
                  </div>
                  <p className="text-sm font-medium text-text-2">{s.subtitle ?? s.title}</p>
                  <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-5">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={13} strokeWidth={1.5} aria-hidden />
                      {timeRange(s)}
                    </span>
                    {s.room && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={13} strokeWidth={1.5} aria-hidden />
                        {s.room}
                      </span>
                    )}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
