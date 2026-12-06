"use client";

import Link from "next/link";
import { ChevronRight, ExternalLink, Megaphone } from "lucide-react";
import { COURSES } from "@/data/courses";
import { STUDENT } from "@/data/clock";
import { useToast } from "@/components/ui/toast";
import { Panel } from "@/components/ui/controls";
import { cn } from "@/lib/cn";

/* Row 3: Announcements · Useful Links · Ongoing Courses (fictional, plausible content). */

const ANNOUNCEMENTS = [
  { id: "a1", from: "Programme Office", title: "Term 3 end-term exam schedule is out", when: "7 Dec" },
  { id: "a2", from: "Library", title: "Extended library hours during submission week", when: "6 Dec" },
  { id: "a3", from: "Careers Office", title: "Industry Immersion info session on Fri 18 Dec, 4:30 PM", when: "5 Dec" },
];

const LINKS = ["Academic calendar", "Student handbook", "IT helpdesk", "Room booking", "Library e-resources"];

const ONGOING = ["DTP7308", "MAST7306", "SAMA7303", "FIFI7303"];

export function BottomPanels({ className }: { className?: string }) {
  const { show } = useToast();
  const notInPrototype = (what: string) => show({ message: `${what} isn't part of this prototype.` });

  return (
    <div className={cn("grid grid-cols-1 gap-3 lg:grid-cols-3", className)}>
      <Panel aria-label="Announcements" className="p-4">
        <Header title="Announcements" onViewAll={() => notInPrototype("Announcements")} />
        <ul className="flex flex-col gap-2">
          {ANNOUNCEMENTS.map((a) => (
            <li key={a.id} className="flex gap-3 rounded-md bg-card p-3">
              <Megaphone size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-text-5" aria-hidden />
              <div className="min-w-0">
                <p className="text-xs text-text-5">
                  {a.from} · {a.when}
                </p>
                <p className="mt-1 text-[13px] font-medium leading-[1.3] text-text-2">{a.title}</p>
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel aria-label="Useful Links" className="p-4">
        <Header title="Useful Links" onViewAll={() => notInPrototype("Useful links")} />
        <ul className="flex flex-col gap-2">
          {LINKS.map((l) => (
            <li key={l}>
              <button
                type="button"
                onClick={() => notInPrototype(l)}
                className="flex w-full items-center justify-between gap-2 rounded-md bg-card px-3 py-2.5 text-left text-[13px] text-text-3 hover:text-text-1"
              >
                {l}
                <ExternalLink size={14} strokeWidth={1.5} className="text-text-5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel aria-label="Ongoing Courses" className="p-4">
        <Header title="Ongoing Courses" href="/courses" />
        <ul className="flex flex-col gap-2">
          {ONGOING.map((code) => {
            const c = COURSES.find((x) => x.code === code)!;
            return (
              <li key={code}>
                <Link
                  href={`/courses/${code}`}
                  className="flex items-center justify-between gap-2 rounded-md bg-card px-3 py-2.5 hover:[&_.n]:text-text-1"
                >
                  <span className="min-w-0">
                    <span className="block text-xs text-text-5">
                      {c.code} · {STUDENT.term}
                    </span>
                    <span className="n mt-1 block truncate text-[13px] font-medium text-text-2">{c.name}</span>
                  </span>
                  <ChevronRight size={16} strokeWidth={1.5} className="shrink-0 text-text-5" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}

function Header({ title, href, onViewAll }: { title: string; href?: string; onViewAll?: () => void }) {
  const cls = "flex items-center gap-1 rounded-md text-xs text-text-4 hover:text-text-1";
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-medium text-text-1">{title}</h2>
      {href ? (
        <Link href={href} className={cls}>
          View All <ChevronRight size={14} strokeWidth={1.5} aria-hidden />
        </Link>
      ) : (
        <button type="button" onClick={onViewAll} className={cls}>
          View All <ChevronRight size={14} strokeWidth={1.5} aria-hidden />
        </button>
      )}
    </div>
  );
}

/** Mobile-only white greeting card (reference 07). */
export function GreetingCard({ className }: { className?: string }) {
  return (
    <section
      aria-label="Greeting"
      className={cn("relative overflow-hidden rounded-lg bg-white py-4 pl-5 pr-4 text-black", className)}
    >
      <span className="absolute left-0 top-1/2 h-8 w-1.5 -translate-y-1/2 rounded-r-sm bg-accent" aria-hidden />
      <h1 className="text-[22px] font-bold leading-tight">Hello {STUDENT.firstName}!</h1>
      <p className="mt-1 text-xs text-[#333]">
        {STUDENT.programme}: {STUDENT.cohort} · {STUDENT.term}
      </p>
    </section>
  );
}
