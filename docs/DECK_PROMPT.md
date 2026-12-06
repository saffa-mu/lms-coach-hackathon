# Build the "Coach Today" submission deck (5 slides, max)

Make a short, calm, easy-to-scan pitch deck for our Coach LMS hackathon submission. Judges should understand the problem, the fix and why Coach can build it in under a minute. **Five slides, no more.** No paragraphs: every slide is a headline plus a few short lines or a visual. Don't ask me questions; this file is the spec. Work in `C:\lms_hackathon`.

**Prototype (live):** https://nextcoach.saffaahmad.com

## Output
- `deliverables/deck/coach-today-deck.pptx` (16:9) **and** `deliverables/deck/coach-today-deck.pdf`, because the submission takes a link or a PDF.
- Export a PNG of each slide to `deliverables/deck/slides/` so I can check them quickly.

## Skills to use
1. `pptx` (anthropic-skills:pptx or document-skills:pptx) builds the deck.
2. `ecc:frontend-slides` can help with layout ideas only. Keep it to 5 slides.
3. `stop-slop` or `humanizer` on every line of text: plain words, no hype, no em-dash chains.
4. `make-pdf`, or the pptx skill's own export, produces the PDF.
5. `webapp-testing` (Playwright) captures screenshots only if `deliverables/screens/` is missing an image you need. Capture from https://nextcoach.saffaahmad.com at 1440×900.
6. `superpowers:verification-before-completion`: open the PDF and every slide PNG before saying you're done.

## Look and feel (match the Coach app, so the deck and prototype feel like one thing)
- Background `#030303`. Cards `#1C1C1C` with radius 8. Amber accent `#F2BD65`, used sparingly: one highlight per slide.
- White `#FFFFFF` headlines, `#B4B4B4` secondary text. Font: Inter, or Arial if Inter isn't available.
- Headline 36–40pt, body 16–20pt. At most ~35 words per slide, not counting screenshot captions.
- Lots of empty space. No stock photos, no gradients, no clip-art, no purple/blue "AI" look, no emojis.
- Screenshots get a rounded `#1C1C1C` frame with a thin `#333333` border.
- Footer on every slide, small and grey: "Coach Today · Coach LMS Hackathon · nextcoach.saffaahmad.com".
- Don't use the official university logo.

## Screenshots
Use the prototype screenshots in `deliverables/screens/`:
- `01-coach-today-dashboard.png`
- `04-team-submitted.png`
- `06-calendar-week-kept.png`
- `00-before-current-coach.png`, if it exists

If one is missing, capture it from the live prototype with Playwright. Never use the images in `reference/`: they hold personal data.

---

## The 5 slides (use this copy; trim it, don't add to it)

### 1 · Title
- **Headline:** Coach Today
- **Sub:** Show what matters. Mark it honestly. Keep my place.
- **Line:** A fix for the Coach dashboard, built with what Coach already stores.
- **Prototype:** nextcoach.saffaahmad.com, shown as a large amber link plus a QR code (generate with the `qrcode` npm package or Python `qrcode`).
- **Visual:** the dashboard screenshot, faded on the right half.

### 2 · The problem
- **Headline:** "Overdue" has stopped meaning anything
- **Three short stat cards** (big number + one line each):
  - **6 → 1**: of 6 "overdue" items, only 1 was real. The rest were last term's tests, an in-class exam, and items a teammate already submitted.
  - **643**: unread notifications in one flat feed. Optional forms sit above graded work.
  - **0**: weeks the calendar remembers. Go back and it resets to this month.
- **Evidence line (small):** 68 student posts on the problem board. The top complaint (13 upvotes) is optional forms crowding the to-do list.
- **The problem in two sentences** (small, at the bottom): Students check Coach several times a day, but graded work is mixed with optional forms, teammates' submissions show as overdue, and the calendar loses your place. So students miss the deadlines that count.

### 3 · The solution
- **Headline:** Coach Today: three fixes, one home screen
- **Three columns, each with an icon, a title and two short lines:**
  - **What matters:**
    - Today's classes first, with deck, recording and notes.
    - Tasks ranked by grade weight, plus a new Forms tab.
  - **Honest status:**
    - "Submitted by teammate: counts for you."
    - Optional forms never turn red or block the screen.
  - **Keep my place:**
    - The calendar remembers your week and view.
    - Overlapping classes show side by side.
- **Visual:** the dashboard screenshot below the columns, or before/after side by side if `00-before` exists.

### 4 · How it works
- **Headline:** The flow
- **Three screenshots in a row, each with a one-line caption:**
  1. Open Coach: today's classes and the 3 tasks that count are on top. (`01`)
  2. A teammate uploads: your card turns green, not overdue. (`04`)
  3. Check a week ahead, open a course, press Back: same week. (`06`)
- **Small line at the bottom:** Designed against Nielsen's 10 usability heuristics: clear status, undo everywhere, no blocking pop-ups, recognition over recall.

### 5 · Why Coach can build it, and how we'd measure it
- **Headline:** Small build, daily impact
- **Left card, "Build effort":**
  - Ranking, Forms tab, calendar memory: front-end only. Coach already stores weightage, item type and group flags.
  - Team submissions: one backend change (look up submissions by team).
- **Middle card, "Impact":** every student, several times a day.
- **Right card, "How we'd measure it":**
  - Share of "overdue" items that are really overdue (target 95%+)
  - Missed graded deadlines per student per term (down)
  - Required-form completion rate (up)
  - Support tickets about wrong overdue status (down)
- **Closing line in amber:** Try it: nextcoach.saffaahmad.com

---

## Checks before you finish
- [ ] 5 slides exactly. No slide over ~35 words of body text, not counting screenshot captions.
- [ ] The prototype link appears on slides 1 and 5 and in every footer. It's clickable in the PDF.
- [ ] Text contrast is readable on the dark background. Nothing is smaller than 12pt.
- [ ] No real student or faculty names, no emails, no university logo.
- [ ] Both PPTX and PDF exist in `deliverables/deck/`, plus the slide PNGs.
- [ ] Report back: the file paths, and one line per slide on what's on it.
