import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Coach Today · Pitch" };

const PILLARS = [
  {
    name: "What matters",
    change: "Today's classes come first with deck, recording, pre-read, Lecture Lens notes and the linked assignment. To-Do ranked by weightage and due date, graded before optional. One Forms tab. Notifications grouped.",
    build: "Front-end only: weightage, item type and materials already exist",
  },
  {
    name: "Honest status",
    change: "“Submitted by teammate, counts for you”. Optional never red, never blocking. “I didn't attend” removes event forms. In-class exams aren't overdue. Last term's leftovers archived.",
    build: "+1 small backend flag: look up submissions by team_id, not just user_id; teams formed in Coach",
  },
  {
    name: "Keep my place",
    change: "Calendar view and week live in the URL, so Back works. Overlapping events side by side. Graded sessions carry a weightage tag.",
    build: "Front-end only: URL query state + sessionStorage",
  },
];

const COUNTERS = [
  ["Overdue", "6", "1 real"],
  ["Upcoming", "14", "9, graded first"],
  ["Forms", "4 places", "1 tab"],
  ["Notifications", "643 unread", "3 that need you"],
  ["Team work shown overdue", "Yes", "0"],
];

const FEAS = [
  ["Rank by weightage + due date", "weightage %, total points, due date", "Front-end"],
  ["Forms tab, optional never red", "item type (Form / Coach Form), required flag", "Front-end"],
  ["Hide forms for events you didn't attend", "event attendance", "Front-end"],
  ["Archive previous-term items", "term on each item", "Front-end"],
  ["In-class exams not overdue", "item type, submission mode", "Front-end"],
  ["Submitted by teammate counts", "group vs individual flag", "+1 backend: team_id lookup"],
  ["Calendar keeps your place", "nothing new", "Front-end (URL state)"],
  ["Grouped notifications + digest", "notification category", "Front-end"],
];

export default function PitchPage() {
  return (
    <div className="mx-auto max-w-[1000px] py-6">
      <p className="text-xs text-text-5">Coach LMS product hackathon · concept prototype</p>
      <h1 className="mt-2 text-[28px] font-semibold leading-tight text-text-1">Coach Today</h1>
      <p className="mt-2 text-lg text-accent">Show what matters, mark it honestly, keep my place.</p>

      <section className="mt-6 rounded-lg bg-panel p-5">
        <h2 className="text-base font-medium">The problem</h2>
        <p className="mt-2 text-sm leading-[1.55] text-text-3">
          Coach students check the dashboard several times a day, but graded work sits alongside optional forms and other sections&apos; quizzes,
          group work a teammate already submitted shows as overdue, and the calendar forgets which week you were viewing. Because Coach treats
          everything as equally urgent and doesn&apos;t keep your place, “Overdue” stops meaning anything and students miss the deadlines that actually count.
        </p>
        <p className="mt-3 text-xs text-text-5">Evidence: 68 problem-board posts (the noisy To-Do cluster alone is ~10 posts, 50 upvotes; #1 post 13 upvotes) and a walkthrough of the live app on 6 Dec 2026.</p>
      </section>

      <section className="mt-4 grid gap-3 md:grid-cols-3">
        {PILLARS.map((p) => (
          <div key={p.name} className="rounded-lg bg-panel p-5">
            <h3 className="text-base font-medium text-accent">{p.name}</h3>
            <p className="mt-2 text-sm leading-[1.5] text-text-3">{p.change}</p>
            <p className="mt-3 rounded-md bg-card p-2.5 text-xs text-green">{p.build}</p>
          </div>
        ))}
      </section>

      <section className="mt-4 rounded-lg bg-panel p-5">
        <h2 className="text-base font-medium">Every student, every day</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {COUNTERS.map(([label, before, after]) => (
            <div key={label} className="rounded-md bg-card p-4">
              <p className="text-xs text-text-5">{label}</p>
              <p className="mt-2 text-sm text-text-5 line-through decoration-[#7a2a30]">{before}</p>
              <p className="mt-1 text-lg font-semibold text-text-1">{after}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 rounded-lg bg-panel p-5">
        <h2 className="text-base font-medium">Can Coach build it?</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs text-text-5">
              <tr><th className="py-2 pr-4 font-medium">Change</th><th className="py-2 pr-4 font-medium">Uses data Coach already stores</th><th className="py-2 font-medium">Effort</th></tr>
            </thead>
            <tbody>
              {FEAS.map(([c, d, e]) => (
                <tr key={c} className="border-t-[0.8px] border-line-2 text-text-3">
                  <td className="py-2.5 pr-4">{c}</td>
                  <td className="py-2.5 pr-4 text-text-4">{d}</td>
                  <td className={`py-2.5 ${e.startsWith("+1") ? "text-yellow" : "text-green"}`}>{e}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/" className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-black">Open the prototype</Link>
        <Link href="/schedule?view=week&date=2026-12-14&filter=all" className="rounded-lg border-[0.8px] border-line-4 px-4 py-2.5 text-sm text-text-2">Try the calendar</Link>
        <Link href="/assignments/dm-group-1" className="rounded-lg border-[0.8px] border-line-4 px-4 py-2.5 text-sm text-text-2">See the team fix</Link>
      </div>
    </div>
  );
}
