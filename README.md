# Coach Today

A clickable concept prototype for the Coach LMS product hackathon.

**Show what matters, mark it honestly, keep my place.**

**Live demo:** https://nextcoach.saffaahmad.com · **Code:** https://github.com/saffa-mu/lms-coach-hackathon (app in `prototype/`)

> The problem we solved and how: [docs/PROBLEM_AND_SOLUTION.md](docs/PROBLEM_AND_SOLUTION.md)

> Concept prototype. Student and faculty names are fictional, and all data is mock data. This is not the official Coach product.

## Problem

Coach students check the dashboard several times a day, but graded work sits alongside optional forms and other sections' quizzes, group work a teammate already submitted shows as overdue, and the calendar forgets which week you were viewing. Because Coach treats everything as equally urgent and doesn't keep your place, "Overdue" stops meaning anything and students miss the deadlines that actually count.

**Evidence**
- Problem board, 68 student posts. The noisy To-Do cluster is about 10 posts and 50 upvotes, including the #1 post (13 upvotes): optional event feedback forms show for everyone and sit in pending tasks.
- Live app walkthrough, 6 Dec 2026:
  - 643 unread notifications in one flat feed.
  - The Upcoming tab lists 4 club forms before any graded work.
  - The Overdue tab has 6 items, and only 1 is real.
  - A blocking "Action Required" modal appears for a non-mandatory form.
  - Teammates show as overdue on group work.
  - The calendar resets to Month view when you press Back.

## Solution: three pillars

| Pillar | What changes | How Coach builds it |
|---|---|---|
| **What matters** | Today's classes come first, with materials. To-Do is ranked by weightage and due date, with graded work first. One Forms tab. Notifications are grouped | Front-end only: weightage, type and materials already exist |
| **Honest status** | "Submitted by teammate, counts for you". Optional items are never red and never block the screen. "I didn't attend" removes event forms. In-class exams aren't overdue. Last term's items are archived | +1 small backend flag: look up submissions by `team_id`. Teams are formed in Coach |
| **Keep my place** | The calendar's view and week live in the URL, so Back works. Overlapping events sit side by side. Graded sessions are tagged | Front-end only: URL state + sessionStorage |

## Run it

```bash
cd prototype
npm install
npm run dev        # http://localhost:3000
```

Production build and end-to-end tests:

```bash
cd prototype
npm run build
npx playwright install chromium   # first time only
npx playwright test coach-today    # end-to-end suite (starts `next start` on :3100)
npx playwright test screens        # regenerates deliverables/screens/*.png
```

The demo clock is fixed at **Tue 8 Dec 2026, 8:40 AM IST**.

- Press **J** or use **Judge notes** in the top bar to show numbered pins with the evidence, the fix, the Nielsen heuristic and the build effort for each change.
- The **Current Coach | Coach Today** switch replays the current behaviour.

## Screens

| Route | What it shows |
|---|---|
| `/` | Dashboard: the Today class strip, the ranked To-Do (Today · Upcoming · Overdue · Forms · Feedback · Concern), a non-blocking forms banner and a compact schedule |
| `/forms` | Required forms on top. Optional forms are grey, with "I didn't attend" and Undo. Forms for events you didn't attend are hidden |
| `/schedule` | The calendar with `?view=&date=&filter=` URL state, so Back works. Supports ← → and T, side-by-side overlaps and weightage tags |
| `/courses/[code]` | Course page with a "Back to Schedule · Week of …" breadcrumb |
| `/assignments`, `/assignments/[id]` | Team submission ("Submitted by Riya · counts for you"), Teams in Coach (join code) and the teammate-claim fallback with a success path and an error path |
| `/notifications` | Notifications in four sections, with "643 unread → 3 need you today" and a daily digest |
| `/sessions/[id]` | Class Hub: pre-read, deck, recording, Lecture Lens notes, the linked assignment and an attendance concern |
| `/pitch` | One-pager: the problem, the three pillars, the counters and the feasibility table |

Screenshots are in [`deliverables/screens/`](deliverables/screens).

## Nielsen's 10 heuristics

| # | Heuristic | Where |
|---|---|---|
| 1 | Visibility of system status | Status chips on every task, tab counts, "Viewing 14–20 Dec", toasts, "Checking Riya's submission…" |
| 2 | Match with the real world | "Counts 40%", "Optional · closes 12 Dec", "Taken in class", "Events you didn't attend" |
| 3 | User control and freedom | Undo on every removal, a banner instead of a modal, browser Back restores the calendar, "Leave team" |
| 4 | Consistency and standards | Coach's own tokens and components, and URLs that behave like any web app |
| 5 | Error prevention | You can't claim a teammate's submission unless it exists. "Replace" and "Leave team" ask for confirmation, and upload is disabled once the team has submitted |
| 6 | Recognition rather than recall | Materials sit on the class cards, weightage is on every graded card, and the breadcrumb returns to the exact week |
| 7 | Flexibility and efficiency | ← → and T on the calendar, Ctrl/⌘+K quick find, J for Judge notes |
| 8 | Aesthetic and minimalist design | Optional forms are out of the To-Do, notifications are grouped, last term's items are archived, and there's one Ally button |
| 9 | Recognise, diagnose, recover from errors | A plain-language team-claim error with two concrete fixes |
| 10 | Help and documentation | An ⓘ "Why this order?" tooltip and Judge notes on every change |

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS v4, lucide-react, date-fns and Playwright. Static mock data only: no backend, no auth, no keys. For Vercel, set the root directory to `prototype`.
