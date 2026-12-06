# Coach Today Implementation Plan

**Goal:** Clickable Coach-identical prototype: "Show what matters, mark it honestly, keep my place." **Spec:** `docs/BUILD_PROMPT.md`

1. Scaffold `prototype/` (Next.js App Router, TS, Tailwind v4, lucide-react, date-fns). Tokens (§4) → `src/app/globals.css` `@theme`. Inter via `next/font`.
2. Shared: `src/data/*` (clock, courses, sessions, tasks, forms, notifications, teams, judge-notes); `src/lib/*` (rank, store); `src/components/ui/*` (chips, tags, toast+undo, dialog, tooltip); `src/components/shell/*` (TopBar, LeftRail, AppShell, Judge context).
3. S1 `/` dashboard: quick cards, Today strip, To-Do panel (Today/Upcoming/Overdue/Forms/Feedback/Concern), banner-not-modal, compact schedule. `rankTasks()` = graded by due asc then weight desc, then optional.
4. S2 Forms tab + `/forms` (Required / Optional / hidden toggle, "I didn't attend" + Undo).
5. S3 `/schedule`: URL state `?view&date&filter` via `router.replace`, sessionStorage restore, ←/→/T, overlap columns, `/courses/[code]?from=` breadcrumb.
6. S4 `/assignments/[id]`: team block, replace-confirm, create/join team dialog, teammate claim (Riya ok / Dev error).
7. P1: Judge mode (J key, 8 pins, Before/After), `/notifications`, mobile home, `/sessions/[id]` Class Hub. P2: `/pitch`, Ctrl+K.
8. QA: `npm run build`, Playwright e2e (Back button, team claim, no red optional, no modal), screenshots → `deliverables/screens/`, README, commit per phase on `feat/coach-today`.

**Review focus:** Back button restores week; optional never red; teammate-submitted never overdue; Undo restores; focus ring + Esc on dialogs.
