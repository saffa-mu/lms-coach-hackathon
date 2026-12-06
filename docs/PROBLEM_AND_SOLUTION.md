# Coach Today: the problem and how we solved it

> Concept prototype for the Coach LMS product hackathon. All names and data are fictional mock data. This is not the official Coach product.

## 1. Problem statement

Students open the Coach dashboard several times a day to answer one question: **"What do I need to do next, and does it count?"** Today Coach can't answer it reliably.

- **Everything looks equally urgent.** Graded assignments sit next to optional club feedback forms and quizzes for other sections. The Upcoming tab showed 4 club forms before any graded work.
- **Status is dishonest.** The Overdue tab listed 6 items, but only 1 was really overdue. Group work a teammate already submitted shows as overdue for everyone else, and in-class exams show as overdue too.
- **Optional things block the screen.** A blocking "Action Required" modal appears for a form that isn't mandatory.
- **Notifications are noise.** 643 unread notifications in one flat feed, with no way to tell which 3 need action today.
- **The app forgets your place.** The calendar resets to Month view when you press Back, so you lose the week you were looking at.

**Result:** "Overdue" stops meaning anything, students learn to ignore the red, and they miss the deadlines that actually count.

### Evidence

- **Student problem board:** 68 posts. The noisy To-Do cluster is about 10 posts and 50 upvotes, including the most upvoted post (13 upvotes): optional event feedback forms show for everyone and sit in pending tasks.
- **Live walkthrough of the current app (6 Dec 2026):** every number above (643 notifications, 4 forms ahead of graded work, 6 "overdue" with 1 real, the blocking modal, teammates marked overdue, the calendar reset) was observed directly.

### Who it's for

A full-time student juggling several courses, group projects and club events, who checks Coach on a laptop between classes and on a phone on the go.

## 2. Our solution: three pillars

**Show what matters, mark it honestly, keep my place.**

### Pillar 1: What matters

- A **Today strip** puts today's classes first, with the pre-read, deck and recording on each card.
- The **To-Do is ranked** by weightage and due date, so graded work comes first. Each card shows what it counts for ("Counts 40%"), and an ⓘ "Why this order?" tooltip explains the ranking.
- **One Forms tab** collects every form. Required forms sit on top. Optional ones are grey and out of the main To-Do.
- **Notifications are grouped** into four sections, with "643 unread → 3 need you today" and a daily digest.

### Pillar 2: Honest status

- **Team submissions count for everyone:** "Submitted by Riya · counts for you". If a link is missing, there's a teammate-claim fallback with a clear success path and a plain-language error path.
- **Optional items are never red** and never block the screen. A non-blocking banner replaces the modal.
- **"I didn't attend"** removes feedback forms for events you skipped, with Undo.
- **In-class exams aren't overdue,** and last term's items are archived.

### Pillar 3: Keep my place

- The calendar's **view, week and filter live in the URL** (`?view=&date=&filter=`), so browser Back and shared links restore exactly what you were looking at.
- Course pages have a **"Back to Schedule · Week of …" breadcrumb**.
- Overlapping events sit side by side, graded sessions are tagged, and ← → and T move through weeks.

## 3. Why it's buildable

| Pillar | Build effort for Coach |
|---|---|
| What matters | Front-end only. Weightage, item type and materials already exist in Coach |
| Honest status | One small backend flag: look up submissions by `team_id`. Teams are already formed in Coach |
| Keep my place | Front-end only: URL state and sessionStorage |

## 4. How we built the prototype

- **Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, lucide-react and date-fns. Static mock data only: no backend, no auth, no keys.
- **Looks like Coach:** we used Coach's own colours, type and components so judges compare behaviour, not styling.
- **Fixed demo clock** (Tue 8 Dec 2026, 8:40 AM IST) so every judge sees the same state.
- **Before/after switch:** "Current Coach | Coach Today" replays today's behaviour next to the fix.
- **Judge notes:** press **J** to see numbered pins with the evidence, the fix, the Nielsen heuristic and the build effort for each change.
- **Usability:** each change maps to one of Nielsen's 10 heuristics (see the [README](../README.md#nielsens-10-heuristics)). Keyboard focus is visible everywhere, and the layout works on mobile.
- **Tested:** a Playwright end-to-end suite covers ranking, team submission (success and error), forms with Undo, calendar URL state and Back, and notifications. It can also run against the deployed URL.

## 5. Where to look

| Route | What it shows |
|---|---|
| `/` | Dashboard: Today strip, ranked To-Do, forms banner, compact schedule |
| `/forms` | Required forms first, optional greyed, "I didn't attend" with Undo |
| `/schedule` | Calendar with URL state, side-by-side overlaps, weightage tags |
| `/assignments/[id]` | Team submission and the teammate-claim fallback |
| `/notifications` | Grouped notifications and daily digest |
| `/sessions/[id]` | Class hub with materials and the linked assignment |
| `/pitch` | One-page summary of the problem, pillars and feasibility |

The deck is in [`deliverables/deck/`](../deliverables/deck) and screenshots are in [`deliverables/screens/`](../deliverables/screens).
