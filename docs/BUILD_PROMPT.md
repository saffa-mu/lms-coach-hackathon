# Build "Coach Today": Coach LMS hackathon prototype

You are building a clickable prototype for a 90-minute product hackathon judged by the Coach LMS team and the product team. **Hard deadline: it must be demo-ready by 16:00 IST today.** Ship P0 first. Polish never blocks P0. Do not deploy (Vercel and the domain come later). Do not ask me design questions: brainstorming is finished and this file is the approved spec. If a skill's process wants a long interview or review loop, skip that part and follow this file.

---

## 0. Ground rules

- **Repo:** `C:\lms_hackathon`. It's a public GitHub repo. Create the branch `feat/coach-today`, commit at the end of every phase, and don't push.
- **The app lives in `C:\lms_hackathon\prototype\`.** The repo root already has README.md, `docs/` and `reference/`, so `create-next-app` would refuse to run there. Run `npx create-next-app@latest prototype --ts --tailwind --eslint --app --src-dir --use-npm --import-alias "@/*" --yes` from the repo root. Every `src/...` path in this file means `prototype/src/...`. Vercel will later use root directory `prototype`.
- **Stack:**
  - Next.js (App Router, TypeScript, `src/`), Tailwind CSS, `lucide-react` icons, `date-fns`.
  - Radix/shadcn primitives (Tabs, Dialog, Tooltip, Popover, Toast) are allowed, restyled to the tokens in §4.
  - Static mock data only. No backend, no auth, no API keys.
  - It must pass `npm run build`, because it'll be deployed to Vercel later.
- **Look (non-negotiable):**
  - It must look exactly like the current Coach LMS, as if Coach fixed itself. It must not look like a new product.
  - Use the tokens in §4 verbatim. Don't re-theme, add gradients, use the purple/blue "AI" look, add glassmorphism, or swap the font.
  - When unsure, copy what Coach already does.
- **Reference screenshots:**
  - The real Coach UI is in `reference/coach-current/`. Open every image before writing any UI.
  - The folder is gitignored because the screenshots contain personal data. Never commit or copy them elsewhere.
- **Optional live reference:**
  - If your built-in browser is logged in to `https://coach.mastersunion.org`, you may look around read-only, to check spacing.
  - Never click Submit, Skip, Save, Upload, or any action there.
- **Privacy (public repo, public deploy later):**
  - Use fictional student and faculty names only, and no emails.
  - Course names and club names may stay real.
  - Don't use the official university logo. Use a text wordmark **"Coach"** plus a small amber-outline chip **"Concept prototype"** in the top bar. Everything else matches Coach.
- **Time boxes (start immediately):**
  - P0 scaffold and shell by **15:35**
  - P0 screens by **15:50**
  - P1 by **15:57**
  - QA and screenshots by **16:05**
  - If you're behind, cut P1 and P2, never P0.

---

## 1. Skills, plugins and connectors (invoke each at the start of its phase)

| Phase | Use | Why |
|---|---|---|
| Plan | `superpowers:writing-plans` (plan ≤ 20 lines, no review loop), `planning-and-task-breakdown` | Turn §6 into ordered tasks with file ownership |
| Scaffold | `ecc:nextjs-turbopack`, `react-best-practices` (vercel-react-best-practices), `ecc:typescript-patterns` | Clean Next.js App Router setup that builds on Vercel |
| Design system | `ecc:design-system`, `frontend-ui-engineering` | Encode §4 tokens as CSS variables + Tailwind theme + small component set |
| UI build | `frontend-design` (direction is FIXED: replicate Coach), `ui-ux-pro-max`, `web-design-guidelines`, `ecc:make-interfaces-feel-better`, `ecc:frontend-a11y` | Fidelity, states, focus rings, contrast, keyboard access |
| References | 21st.dev MCP: `plugin_21st_21st:21st-ui-reference` then `search` (e.g. "week calendar grid overlapping events", "tabs with count badge") | Borrow structure and behaviour only; restyle to Coach tokens |
| Component libraries (from my CLAUDE.md) | Check current docs first. Skiper UI (`npx shadcn add @skiper-ui/skiper<N>`, free ones need attribution) and Vengeance UI (`npx shadcn@latest add https://www.vengenceui.com/r/<name>.json`) | Only if a primitive fits (e.g. animated tooltip for in-context help) and can be restyled to Coach tokens. Skip Animmaster (paid) unless I confirm its files are in the repo. Don't spend more than 3 minutes here |
| Parallel build | `superpowers:dispatching-parallel-agents` or `superpowers:subagent-driven-development` | After shell + data exist, build S1/S2, S3 and S4 in parallel with disjoint folders (see §10) |
| Microcopy | `humanizer` or `stop-slop` | Plain student language (Nielsen #2), no jargon |
| Verify in browser | `run` skill or built-in browser `preview_start`. Create `C:\lms_hackathon\.claude\launch.json` with `{"version":"0.0.1","configurations":[{"name":"coach-today","runtimeExecutable":"npm","runtimeArgs":["--prefix","prototype","run","dev"],"port":3000}]}` | See every screen at 1440×900 and 390×844 |
| QA | `webapp-testing` (Playwright), `ecc:click-path-audit`, `design-review`, `superpowers:verification-before-completion` | Click-through, Back-button test, visual match vs reference, screenshots |
| Git | `git-workflow-and-versioning` | Small commits per phase |
| Later, NOT now | `setup-deploy`, Vercel MCP, `pptx` / `make-pdf` | Deployment and deck come after the prototype |

---

## 2. How we're scored (build for this)

| Criterion | Weight | Judges ask | How the prototype earns it |
|---|---|---|---|
| Problem evidence | **25** | Is the pain real and validated? | Judge-mode pins cite problem-board upvotes and facts seen in the live app; Before/After toggle reproduces the real pain |
| Solution & UX | **25** | Clear flow, well-made screens | Coach-identical visuals, one clear flow per pillar, all 10 Nielsen heuristics visibly applied (§8) |
| Feasibility | **25** | Can Coach realistically build it? | Every change is labelled "Uses data Coach already stores" or "+1 small backend flag"; no new infrastructure |
| Impact | **15** | How many students, how often | "Every student, every day": before/after counters (e.g. Overdue 6 → 1 real) |
| Pitch clarity | **10** | Understood the first time | One line + three pillars on `/pitch` |

The judges' three questions are: **Is it real? Does it fix it? Can Coach build it?** Every screen should answer at least one of them.

---

## 3. Problem, evidence, solution

**Problem (the required two sentences):**
> Coach students check the dashboard several times a day, but graded work sits alongside optional forms and other sections' quizzes, group work a teammate already submitted shows as overdue, and the calendar forgets which week you were viewing. Because Coach treats everything as equally urgent and doesn't keep your place, "Overdue" stops meaning anything and students miss the deadlines that actually count.

**Evidence: problem board (68 student posts):**
- The noisy To-Do cluster (optional vs graded, pop-ups, irrelevant tasks) is about 10 posts and 50 upvotes. It includes the **#1 post (13 upvotes):** optional event feedback forms show for everyone, including people who didn't attend, and sit in pending tasks.
- Other posts:
  - "To-Do list populated with stuff that isn't required" (7 upvotes)
  - "Everyone sees everything, e.g. other sections' quizzes" (6 upvotes)
  - "Action Required popup blocks the dashboard on every visit for a non-mandatory task" (4 upvotes)
  - "Daily nudge for what's due" (4 upvotes)
  - "Optional and required tasks compete for attention" (4 upvotes)
  - "Upcoming tab puts optional club forms above graded work" (3 upvotes)
  - "Still showing overdue from previous terms" (2 upvotes)
- Class materials and the today view: about 8 posts and 20 upvotes (decks and recordings hard to find, calendar not clickable, home cluttered).
- Calendar: "overlapping events hide their titles" (4 upvotes) and "highlight sessions that carry weightage" (3 upvotes).
- Groups: "No option to create groups for group assignments; we fill a Google Sheet" (2 upvotes).

**Evidence: seen in the live Coach app (6 Dec 2026):**
- 643 unread notifications, in one flat feed. One grade change fires 2 notifications, and a feedback form arrived labelled "Quiz Uploaded".
- The Upcoming tab (14 items) lists 4 club feedback and registration forms before any graded work.
- The Overdue tab has 6 items:
  - one due 21 Sep, from an old challenge
  - two Statistics tests that were already graded (score notification on 3 Dec)
  - an in-class exam shown as an overdue "Assignment"
- Optional event feedback forms are shown in red as "Overdue". A full-screen "Action Required" modal blocks the page for 1 non-mandatory form, and "Skip for now" doesn't stick.
- Digital Marketing "Group Assignment 1" says only one member needs to submit, but groups are collected in a Google Sheet. Coach doesn't know the team, so teammates show as overdue.
- Calendar: Week view, moved to 14–20 Dec, opened another page, pressed Back. It came back to **Month view of the current month**.
  - The URL never changes from `/schedule`, and nothing is saved, so the view and the week are both lost.
- What Coach already stores:
  - **weightage %, total points, item type** (Assignment / Quiz / Form / Coach Form / Metrics), and a **group vs individual** flag
  - The Assignments page already has a "Hide zero-weightage" filter.

**Solution: "Coach Today". One line: _Show what matters, mark it honestly, keep my place._**

| Pillar | What changes | How Coach builds it |
|---|---|---|
| **What matters** | Today's classes come first, each with deck / recording / pre-read / Lecture Lens notes / linked assignment. To-Do is ranked by weightage + due date, graded before optional. New **Forms** tab. Notifications grouped | Front-end only: weightage, type and materials already exist |
| **Honest status** | "✓ Submitted by teammate, counts for you". Optional never red, never blocking. "I didn't attend" removes event forms. In-class exams aren't "overdue". Last term's leftovers archived | +1 small backend flag: look up submissions by `team_id`, not just `user_id`; teams formed in Coach instead of a Sheet |
| **Keep my place** | Calendar view + week live in the URL, so Back works. Overlapping events side by side. Graded sessions carry a weightage tag | Front-end only: URL query state + sessionStorage |

---

## 4. Design system (extracted from the live Coach app's computed styles; use exactly)

```css
:root {
  /* surfaces */
  --bg: #030303;          /* page, top bar, left rail */
  --panel: #1C1C1C;       /* big cards: To Do, Announcements, Ongoing Courses (radius 8–10px, padding 12–16px) */
  --card: #131316;        /* list items, course cards, calendar canvas (radius 6–8px, padding 16px) */
  --event: #1D1D20;       /* calendar event blocks (radius 8px) */
  --inset: #0E0E10;       /* segmented-control track, tab count bubbles */
  --chip: #262626;        /* neutral due-date chip */
  --overdue: #58181C;     /* overdue chip background (text #DDDDDD) */
  /* lines */
  --line-1: #242424; --line-2: #2C2C2C; --line-3: #333333; --line-4: #484848; --line-5: #525252; --line-6: #7A7A7A;
  /* accent (amber) */
  --accent: #F2BD65; --accent-08: rgba(242,189,101,.08); --accent-10: rgba(242,189,101,.10);
  /* text */
  --text-1: #FFFFFF; --text-2: #E8E8E8; --text-3: #DDDDDD; --text-4: #D4D4D4; --text-5: #B4B4B4; --text-6: #7A7A7A;
  /* item-type colours (outline tags) */
  --type-assignment: #CD7013; /* Assignment, Form */
  --type-coachform: #1BA9A0;  /* Coach Form */
  --type-metrics: #B060D9;    /* Metrics */
  /* notification category tags (solid, black text) */
  --notif-feed: #7B98FF; --notif-event: #0075FF;
  /* status */
  --success: #00C1A0; --green: #0CD977; --danger: #DF2935; --yellow: #FFC61C;
}
```

**Type:**
- Font is **Inter** (400/500/600/700) via `next/font/google`. Coach self-hosts Inter.
- Section titles are 16px/500. Card titles are 14px/500 in `--text-2`. Meta text is 12px in `--text-5`.
- Pills are 12px. Solid notification tags are 10px/500 with black text. Line-height is about 1.2.

**Components (copy these specs):**
- **To-Do tab pill:**
  - Height 35, radius 8, padding 9px 8px, 12px/500.
  - Inactive: transparent with a 0.8px `--line-5` border and white text. Active: `--accent` background with `#000` text.
  - Count bubble at the top-right: `--inset` background, radius 8, height 14, 10–12px.
- **Segmented control (Day | Week | Month):**
  - Track: `--inset` background, 0.8px `--line-2` border, radius 30, padding 4.
  - Item: padding 6px 16px, radius 20, 12px. Active item: `--accent` background with black text.
- **Filter chip (All / Sessions (n) / Events (n) / Assessments (n) / Holidays (n)):**
  - Radius 999, padding 8px 16px, 12px, 0.8px `--line-1` border, `--text-4` text, with a leading icon.
  - Active: `--accent` border, `--accent-08` background, `--accent` text.
- **Date-range pill:** 0.8px `--line-4` border, radius 30, with ‹ › round buttons, e.g. "Dec 14 – Dec 20".
- **Type tag:** outline pill, radius 999, padding 6px 12px, 0.8px `--line-3` border, 12px/600, icon + label in the type colour.
- **Due chip:** `--chip` background, `--text-3` text, radius 20, padding 6px 12px, 12px, clock icon. The overdue variant has an `--overdue` background.
- **Soft amber tag** (e.g. "InClass", "100%", "Counts 40%"): `--accent-10` background, `--accent` text, radius 100, padding 2–4px 8px, 12px.
- **List card:** `--card` background, radius 6, padding 16, gap 8. Order inside: type tag → course name (12px `--text-5`) → title (14px/500 `--text-2`) → chips row.
- **Panel:** `--panel` background, radius 8, padding 12px 0 for the To-Do panel, 15–16px elsewhere.
- **To-Do header:**
  - Amber date badge: `--accent` background, radius 6, padding 5px 10px, day 10px over date 13.6px/600, text `#030303`.
  - Then "To Do List" (16px/500) and an ⓘ info icon.
- **Calendar:**
  - Canvas: `--card` background, 0.8px `--line-1` border, radius 12. Time column header reads "GMT +5:30 h". Day headers like "MON 14" at 12px.
  - Today: amber header text and a column tinted dark navy (about `#0B1E33`). The now-line is amber with a small amber time pill.
  - Event block: `--event` background, radius 8, 3px left border by type (session `--accent`, event `--success`, assessment `--type-metrics`, holiday `--line-6`). Title 12px/500 `#FAFAFA`, time 12px.
- **Icons:** lucide-react, 16–18px, stroke 1.5, white or `--text-5`.

**Layout at 1440×900 (match `reference/coach-current/01–02`):**
- **Top bar:**
  - Height 82, `--bg`, padding 18px 15px 10px 20px.
  - Left: hamburger, then the "Coach" wordmark and the "Concept prototype" chip.
  - Right:
    - search pill "Type to search…" with `⌘K | CTRL + K` hints
    - language globe
    - bell with count badge
    - two utility icons
    - profile avatar (initials)
- **Left rail:** width 64, `--bg`, padding 6. Icon buttons for Dashboard, Courses, Placement, Assignments, Schedule, Notifications and Support, plus the profile and logout icons at the bottom. Each has a tooltip label. The active icon is tinted amber.
- **Content (`--bg`, gaps 12–16px):**
  - Row 1, quick cards:
    - Attendance ring ("Overall 100%", "TERM 3", "KEEP IT UP")
    - My Courses →
    - Messages →
    - Lecture Lens · Powered by AI ("NOTES | TRANSCRIPTS | QUIZZES") →
    - Career Coach banner with an amber CTA "Explore Career Coach"
  - **NEW row 1b:** the "Today" class strip (S1).
  - Row 2: Schedule card (about 62% width) and the To-Do panel (about 31%, sticky).
  - Row 3: Announcements · Useful Links · Ongoing Courses.
  - Floating: a yellow sticky-note icon at the top-right of the content, and **one** Ally bot button at the bottom-right.
- **Mobile (<768px, match `reference/coach-current/07–09`):**
  - Top bar: hamburger · centred page title · bell with count. Below it, a full-width search field.
  - **White** greeting card: "Hello Aarav!" in black, with "PGP in Technology & Business Management: cohort-7 · Term 3".
  - Then the Today-first content (S6).

---

## 5. Demo data (put in `src/data/*`; keep it typed)

**Clock:**
- `DEMO_NOW = 2026-12-08T08:40:00+05:30` (Tuesday) in `src/data/clock.ts`. Every "today", "next class" and "due" label uses it.
- Show "Demo time: Tue 8 Dec, 8:40 AM" only in Judge mode.

**Student:** Aarav (fictional), PGP in Technology & Business Management · cohort-7 · Term 3 · Section A. Attendance 100%.

**Courses** (real names and codes, fictional faculty):

| Code | Course |
|---|---|
| FIFI7303 | Financial Modelling - A |
| MAST7308 | Macroeconomics - A |
| DTP7308 | Product Growth |
| DTP7307 | Makers Lab |
| MAST7306 | Digital Marketing - A |
| DTP7306 | AI In Business - 3 |
| SAMA7304 | Science Of Selling - B |
| SAMA7303 | Market Research |
| MAST7307 | Human Resource Management - B |
| SAMA7306 | B2B Marketing |

Product Growth sessions (real titles):
- S6 "What should we charge, how should we package it, and what must never be discounted?" (Tue 8 Dec, 09:00–11:00, Room 705, SEED)
- S7 "Which 3 experiments should we run next week, and what evidence is good enough to ship?" (9 Dec)
- S8 "How do you win growth internally when stakeholders disagree?" (10 Dec)
- S9 "Given limited time and imperfect data, what growth strategy and 90-day plan would you bet on?" (11 Dec, 09:00–13:15)

Fill the weeks of 7–11 and 14–18 Dec with plausible slots for the other courses: 11:15–13:15, 14:15–16:15, 16:30–18:00.

Also add these:
- Overlapping events on 18 Dec: B2B Marketing 16:30–18:00, "Industry Immersion info session" 16:30–17:30 and "Growth Beyond Campus talk" 17:00–18:00.
- Event "Interfrat Basketball" on Sun 20 Dec, 13:00–20:00.
- Graded sessions carry a weightage tag, e.g. S9 "Capstone presentations · 45%".

**Assignments ("Coach Today" view):**

| Course | Title | Kind | Weight | Due | Status shown |
|---|---|---|---|---|---|
| Product Growth | Session 6 Independent Research (individual) | Assignment | 10% | 8 Dec 11:59 PM | To do, **Today** |
| Digital Marketing - A | Group Assignment 1 | Group (5–6) | 40% | 8 Dec 11:59 PM | **✓ Submitted by Riya for Team Nimbus, counts for you** (7 Dec 9:14 PM, `team-nimbus-deck.pdf`) |
| Product Growth | Session 7 Independent Research | Assignment | 10% | 9 Dec | Upcoming |
| Product Growth | Capstone Boardroom Growth Bet (ODC) | Assignment | 45% | 10 Dec | Upcoming, ranked #1 |
| Product Growth | Session 8 Independent Research | Assignment | 10% | 10 Dec | Upcoming |
| CEP – Product Management | Product Teardown of the Month | Group (team made in Coach) | Portfolio | 10 Dec | Team of 4, not submitted, "any member can upload" |
| Makers Lab | Capstone Project | Assignment | 30% | 31 Dec | Upcoming |
| Human Resource Management - B | Class Participation | In class | 30% | n/a | "Graded in class: nothing to upload" |
| Product Growth | Reflection Journal (post every session, individual) | Assignment | 5% | 21 Nov | **Overdue** (the only real one) |
| AI In Business - 3 | Exam 1 | In-class exam | 20% | 5 Dec | "Taken in class: result pending" (not overdue) |
| Statistics For Business (Term 2) | Test 3; Test – Best 2 of 3 | Test | n/a | 18–19 Nov | **Archived from Term 2** (already graded) |
| Dropshipping Challenge | Metrics Submission 7/7 | Metrics | n/a | 21 Sep | **Archived from Term 2** |

**Teams (fictional):**
- Team Nimbus: Aarav, Riya Kapoor, Arjun Mehta, Sana Qureshi, Dev Malhotra.
- CEP teardown team: Aarav, Ishaan Rao, Meera Iyer, Kabir Sethi. Join code `NIM8Q4`.

**Forms tab:**
- **Required (2):** "Course feedback: Product Growth (mid-term)", due 10 Dec; "Session feedback: Market Research, Netflix ethnography", due 9 Dec.
- **Optional (4 visible):** these are for events Aarav attended or that are open to everyone.
  - The Human Factor by HROS Club (feedback)
  - Fireside chat with a startup co-founder (feedback)
  - Coach LMS: Student Feedback & Q&A (feedback)
  - Global Immersion registration (Study at Imperial College London, 8 weeks), closes 12 Dec
- **Hidden (3):** for events Aarav didn't attend: Free Period by FOCOS club, FC 26 Intercollegiate 2v2 Championship by SMG club, VIP Deck Validation Mixer. Footer reads "3 hidden: events you didn't attend · Show".

**Notifications (643 unread):** group them into four sections.
- **Act now (3):** Session 6 research due tonight; course feedback due; team invite.
- **Grades (1 digest card):** "Operations and Supply Chain: 5 scores and 2 feedback updates".
- **Classes and materials (6):** pre-read / post-class material uploaded; session in 1 hour.
- **Campus feed and events (collapsed):** feed posts, "event starts in 6 hours"…

Header stat: **"643 unread → 3 need you today"**.

**Before-mode data** (for the toggle in §9): Upcoming shows 14 items, with the 4 club forms first. Overdue has 6 items, including the Sep item, the graded tests and Exam 1, all with red chips. Feedback has 5 event forms in red. The blocking "Action Required" modal opens on load.

---

## 6. Screens and behaviour

### P0: must ship (in this order)

**S1 · Dashboard "Coach Today" (`/`)**
- **"Today" class strip:**
  - Horizontally scrollable session cards: course, session title, time, room.
  - The first card has an amber chip "Next class in 20 min".
  - Each card has icon buttons (Pre-read · Deck · Recording · Lecture Lens notes) and a linked assignment with a weightage tag. They open the Class Hub (S5), or link to `/sessions/[id]` if S5 isn't built.
  - Empty state for days with no classes: "No classes today. Next: Wed 9 Dec, 9:00 AM · Product Growth".
- **To-Do panel:**
  - Tabs: **Today · Upcoming · Overdue · Forms (NEW) · Feedback · Concern**. Today is the default.
  - Ranking: graded first (due soonest, then highest weightage), then everything else.
  - Every graded card shows a soft-amber "Counts 40%" tag.
  - The ⓘ tooltip "Why this order?" explains the rule (Nielsen #10).
- **Team card:** Group Assignment 1 shows in Today as done, with a green check chip "Submitted by Riya · counts for you". It never reaches Overdue.
- **Overdue tab:**
  - Shows only Reflection Journal.
  - Below it, two quiet lines: "Exam 1 · Taken in class: result pending" and a collapsible "Archived from Term 2 (3)".
- **No blocking modal.** At the top of the panel, a slim non-blocking banner: "2 required forms due this week · Open Forms" with "Remind me tomorrow". That choice persists in `localStorage` and shows a toast with Undo.
- **Schedule card:** the same component as S3, in compact Week view.

**S2 · Forms tab (panel) + `/forms` (full page, same component)**
- **Required** sits on top: normal chips, red only if a required form is actually past due.
- **Optional:**
  - Grey "Optional · closes 12 Dec" chip, never red.
  - Actions: **Fill form** and **I didn't attend**. The latter removes the card with an Undo toast (5 s) (Nielsen #3, #5).
  - The footer link "3 hidden: events you didn't attend · Show" toggles them.

**S3 · Calendar (`/schedule`): "keep my place"**
- Header copies Coach: "Schedule" title, date-range pill ‹ ›, filter icon, Day | Week | Month, expand icon. Below it, the filter chips with counts.
- **The URL is the source of truth:** `?view=week&date=2026-12-14&filter=all`.
  - ‹ ›, the Today button, the view switch and the filter chips update it with `router.replace`, so the browser Back button leaves the page instead of stepping through weeks.
  - Returning restores exactly what you were viewing.
- Also save the last state to `sessionStorage`, so opening Schedule from the left rail restores it. Show "Viewing 14–20 Dec" and a "Jump to today" button (Nielsen #1, #3).
- Keyboard: ← / → change the week and **T** jumps to today (Nielsen #7).
- Clicking an event opens the course page `/courses/[code]?from=<encoded schedule URL>`. Its breadcrumb reads "← Back to Schedule · Week of 14–20 Dec".
- **Overlapping events** sit side by side in equal columns. The full title shows in a tooltip on hover or focus. With more than 3 overlaps, show a "+N" chip.
- Graded sessions get a soft-amber weightage tag.

**S4 · Team submission (`/assignments/dm-group-1`, `/assignments/cep-teardown`)**
- **Detail layout:** copy Coach's assignment card. Header "MAST7306 | Digital Marketing - A", faculty, type tag, description with "See more", Total Points, Weightage, due date.
- **Team block:**
  - Member avatars (initials) and "Submitted by Riya Kapoor · 7 Dec, 9:14 PM · team-nimbus-deck.pdf".
  - "Counts for everyone in Team Nimbus".
  - The upload button is disabled for others, with the reason shown. "Replace team submission" needs a confirmation dialog (Nielsen #5).
- **Teams in Coach** (replaces the Google Sheet): a "Create team / Join with code" dialog. It takes a 6-character code, allows max 6 members, shows the section, and has "Leave team" with a confirmation.
- **Fallback for courses still using a Sheet:** button "My teammate already submitted" → pick a teammate.
  - Pick Riya: "Checking Riya's submission…" (spinner, 1 s), then success: "Found Riya's upload (7 Dec, 9:14 PM). You're covered: this won't show as overdue." The card turns green everywhere.
  - Pick Dev: the error path in plain words: "We couldn't find a submission from Dev for Group Assignment 1." Offer two fixes: "Ask Dev to upload" (copies a message) or "Upload it yourself" (Nielsen #9).
  - The faculty-visible note reads "Linked via team claim".

### P1: if P0 is done by about 15:50 (do them in this order)

- **S8 · Judge mode + Before/After (§9).** Do this first: it has the highest score per minute.
- **S7 · Notifications (`/notifications`):**
  - The four grouped sections from §5, with duplicates merged.
  - Filter chips, "Mark section as read", and a "Daily digest at 8:00 AM" toggle.
  - Header stat "643 unread → 3 need you today".
- **S6 · Mobile home (390×844):**
  - Order: next-class card → top 3 graded tasks → Forms count chip → today's sessions with materials → ongoing courses.
  - One Ally button. No AI-headshots promo above the fold.
- **S5 · Class Hub (drawer from the Today strip or `/sessions/[id]`):** pre-read, deck (PDF thumbnail), recording (video placeholder), Lecture Lens notes summary with a transcript link, linked assignment with weightage and due date, and "Raise attendance concern".

### P2: only if there's time

- `⌘K / Ctrl+K` quick find over tasks, forms and sessions. Coach already shows this shortcut.
- A one-time coach mark on the new Forms tab: "All forms now live here".
- `/pitch` one-pager (§9).

---

## 7. Behaviour rules (apply everywhere)

- Optional items are **never** red, never in Overdue, and never block the screen.
- "Overdue" means graded work, due in this term, that you haven't submitted and no teammate has submitted.
- Every action that removes or changes something shows a toast with **Undo** (5 s).
- Every status is visible on the card (Nielsen #1). Don't hide state behind clicks.
- Buttons say what they do ("Fill form", "Upload it yourself"), never just "OK" or "Proceed".
- Keyboard: every interactive element is reachable with Tab and shows an amber focus ring (2px `--accent`). Dialogs trap focus and close on Esc.
- Contrast: body text on `--card` stays ≥ 4.5:1. Don't use `--text-6` for anything important.

---

## 8. Nielsen's 10 usability heuristics (the judges' reference: nngroup.com/articles/ten-usability-heuristics). Each must be visibly applied

| # | Heuristic | Where it shows up |
|---|---|---|
| 1 | Visibility of system status | Status chips on every task ("Submitted by teammate ✓", "Due tonight", "Optional"), tab counts, "Viewing 14–20 Dec", toasts after actions, "Checking Riya's submission…" |
| 2 | Match between system and real world | Student words: "Counts 40% of your grade", "Optional: no penalty", "Taken in class", "Events you didn't attend"; no "Coach Form" jargon in titles (keep the tag) |
| 3 | User control and freedom | Undo on "I didn't attend" / "Remind me tomorrow"; non-blocking banner instead of modal; browser Back restores the calendar; "Leave team" |
| 4 | Consistency and standards | Coach's own tokens and components everywhere; same tag and chip styles; Back/URL behave like every web app |
| 5 | Error prevention | Can't claim a teammate's submission unless it exists; confirm "Replace team submission" and "Leave team"; upload disabled once the team has submitted |
| 6 | Recognition rather than recall | Materials on today's class cards; weightage on every graded card; teammates' names on the card; calendar remembers where you were; breadcrumb back to the exact week |
| 7 | Flexibility and efficiency of use | ←/→ and T on the calendar, ⌘K quick find (P2), Graded/Optional filter, persisted preferences |
| 8 | Aesthetic and minimalist design | Optional forms out of the To-Do; notifications grouped; previous-term items archived; one Ally button; nothing new added to the visual language |
| 9 | Help users recognize, diagnose, recover from errors | Plain-language team-claim error with two concrete fixes; required-form overdue explained |
| 10 | Help and documentation | ⓘ "Why this order?" tooltip; one-time coach mark on Forms; Judge notes explain each change |

Before you finish, run a quick heuristic evaluation against this table. Fix anything rated severity ≥ 2 (Nielsen's 0–4 scale), and list what you checked in your final report.

---

## 9. Judge mode, Before/After, and `/pitch`

- **Judge notes:**
  - A toggle in the top bar, also on key **J**. Off by default (Nielsen #8).
  - When it's on, numbered amber pins appear on each changed element. Clicking a pin opens a popover with:
    - **Problem**, with evidence ("Problem board: 13 upvotes" / "Seen in live Coach: 643 unread")
    - **Fix**
    - **Nielsen #**
    - **Build effort** ("Front-end only: uses weightage + type Coach already stores" / "+1 backend flag: team_id in submission lookup")
  - Data lives in `src/data/judge-notes.ts`. Aim for 8 pins: ranking, Forms tab, team card, overdue cleanup, banner-not-modal, calendar URL state, overlaps, Today strip.
- **Before / After:**
  - A segmented "Current Coach | Coach Today" control, visible while Judge notes are on.
  - Before mode replays today's real behaviour from the §5 before-data: forms first, red optional items, stale overdue, the blocking "Action Required" modal on load, and the calendar resetting to Month on Back. Same components, so it's cheap.
- **`/pitch`** (P2, in Coach styling):
  - The two-sentence problem and the three pillars.
  - Counters:
    - Overdue 6 → 1 real
    - Upcoming 14 → 9 graded first
    - Forms in 4 places → 1 tab
    - 643 unread → 3 that need you
    - Team overdue → 0
  - A feasibility table.

---

## 10. Execution plan

1. **15:25–15:35 · Scaffold:**
   - `create-next-app` into `prototype/` (command in §0), then `npm --prefix prototype i lucide-react date-fns`.
   - Put the tokens in `globals.css` and the Tailwind theme.
   - Build the app shell (top bar, left rail, content grid) and the data files (§5).
   - Create `.claude/launch.json` and check the shell in the browser against `reference/01`.
   - Commit.
2. **15:35–15:50 · Parallel P0** (`dispatching-parallel-agents`). Each agent gets the §4 tokens and §7 rules, and owns only its own files:
   - **Agent A:** `src/app/page.tsx`, `src/components/todo/*`, `src/components/today/*`, `src/app/forms/*` (S1, S2)
   - **Agent B:** `src/app/schedule/*`, `src/components/calendar/*`, `src/app/courses/*` (S3)
   - **Agent C:** `src/app/assignments/*`, `src/components/team/*` (S4)
   - All paths above are under `prototype/`.
   - Shared UI primitives (`src/components/ui/*`) are made in step 1 only. Agents don't edit them. If one needs a change, it reports back to you.
   - Merge, run, fix, commit.
3. **15:50–15:57 · P1** in this order: Judge mode + Before/After, Notifications, Mobile, Class Hub. Commit after each one that works.
4. **15:57–16:05 · QA and deliverables:**
   - `npm --prefix prototype run build` must pass, with no type errors and no console errors.
   - Playwright (`webapp-testing`):
     - Click every P0 flow at 1440×900 and 390×844.
     - Back-button test: `/schedule` → Week → forward 2 weeks → click an event → course page → `page.goBack()` → assert Week view and 14–20 Dec.
     - Team-claim test: Riya succeeds, Dev shows the error.
   - Screenshots (1440×900 unless noted) to `deliverables/screens/`:
     - `01-coach-today-dashboard.png`
     - `02-forms-tab.png`
     - `03-overdue-honest.png`
     - `04-team-submitted.png`
     - `05-team-claim-error.png`
     - `06-calendar-week-kept.png`
     - `07-notifications.png`
     - `08-mobile-home.png` (390×844)
     - `00-before-current-coach.png`, if Before mode exists
   - `design-review` against `reference/coach-current/`: fix any token or spacing drift.
   - Update `README.md`: problem, solution, three pillars, how to run, screen list, heuristics table. No private data.
   - Commit on `feat/coach-today`.

---

## 11. Definition of done

- [ ] P0 screens S1–S4 work end to end with mock data, desktop and mobile.
- [ ] It looks like Coach: same colours, Inter, pills, chips, cards and layout as the reference screenshots.
- [ ] Browser Back on the calendar returns to the same view and week (Playwright-verified).
- [ ] The team-submitted card shows in Today, never in Overdue. The claim flow has a working success path and error path.
- [ ] No optional item is red. No modal blocks on load in "Coach Today" mode.
- [ ] All 10 heuristics are visibly applied (§8). The self-audit is done.
- [ ] `npm --prefix prototype run build` passes. Screenshots are saved in `deliverables/screens/` at the repo root. The root README is updated. Committed on `feat/coach-today`, not pushed.

**Final report to me (short):**
1. What's built (by screen) and what was cut.
2. How to run it (`npm run dev`, URL).
3. Screenshot paths.
4. Heuristic self-audit results.
5. Anything I must check by hand.

Then stop. Deployment and the deck come next.
