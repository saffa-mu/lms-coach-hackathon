export type JudgeNote = {
  id: string;
  n: number;
  title: string;
  problem: string;
  evidence: string;
  fix: string;
  nielsen: string;
  effort: string;
  effortKind: "frontend" | "backend";
};

export const JUDGE_NOTES: JudgeNote[] = [
  {
    id: "today-strip", n: 1, title: "Today's classes first",
    problem: "Decks, recordings and pre-reads are hard to find; the calendar isn't clickable and home is cluttered.",
    evidence: "Problem board: ~8 posts, 20 upvotes on class materials and the today view",
    fix: "A Today strip with each class's pre-read, deck, recording, Lecture Lens notes and linked assignment, one tap away.",
    nielsen: "#6 Recognition rather than recall",
    effort: "Front-end only: materials and session links already exist in Coach", effortKind: "frontend",
  },
  {
    id: "ranking", n: 2, title: "Graded work ranked first",
    problem: "Upcoming puts optional club forms above graded work, so everything looks equally urgent.",
    evidence: "Seen in live Coach: Upcoming (14) lists 4 club forms before any graded work · Problem board: 'Optional and required compete' (4 upvotes), 'To-Do full of stuff that isn't required' (7)",
    fix: "Rank by weightage and due date, graded before optional, with a 'Counts 40%' tag on every graded card and a 'Why this order?' tip.",
    nielsen: "#8 Aesthetic & minimalist · #10 Help",
    effort: "Front-end only: uses weightage % + item type Coach already stores", effortKind: "frontend",
  },
  {
    id: "forms-tab", n: 3, title: "One Forms tab",
    problem: "Optional event feedback forms show for everyone, including people who didn't attend, and sit in pending tasks.",
    evidence: "Problem board #1 post: 13 upvotes · 'Everyone sees everything' (6 upvotes)",
    fix: "All forms in one tab: Required on top, Optional grey and never red, 'I didn't attend' removes event forms (with Undo).",
    nielsen: "#2 Real-world language · #3 User control",
    effort: "Front-end only: item type (Form / Coach Form) already stored; attendance already recorded", effortKind: "frontend",
  },
  {
    id: "team-card", n: 4, title: "Submitted by teammate counts",
    problem: "Group Assignment 1 says one member submits, but Coach doesn't know the team, so teammates show as overdue.",
    evidence: "Seen in live Coach: Digital Marketing 'Group Assignment 1'; groups collected in a Google Sheet · Problem board: 'No option to create groups' (2 upvotes)",
    fix: "'✓ Submitted by Riya, counts for you'. Teams formed in Coach with a join code; fallback claim for courses still on a Sheet.",
    nielsen: "#1 Visibility of status · #5 Error prevention",
    effort: "+1 backend flag: look up submissions by team_id, not just user_id", effortKind: "backend",
  },
  {
    id: "overdue", n: 5, title: "Honest Overdue",
    problem: "Overdue (6) holds a Sep item from an old challenge, two tests already graded, and an in-class exam.",
    evidence: "Seen in live Coach: 6 Dec, Overdue tab · Problem board: 'Still showing overdue from previous terms' (2 upvotes)",
    fix: "Overdue = graded, this term, not submitted by you or a teammate. Exam 1 shows 'Taken in class: result pending'; Term 2 leftovers archived.",
    nielsen: "#1 Visibility · #8 Minimalist",
    effort: "Front-end only: term, item type and grade status already stored", effortKind: "frontend",
  },
  {
    id: "banner", n: 6, title: "Banner, not a blocking modal",
    problem: "A full-screen 'Action Required' modal blocks the dashboard on every visit for a non-mandatory form; 'Skip for now' doesn't stick.",
    evidence: "Seen in live Coach (mobile) · Problem board: 'Action Required popup blocks the dashboard' (4 upvotes)",
    fix: "A slim banner for required forms only. 'Remind me tomorrow' is remembered, with Undo.",
    nielsen: "#3 User control and freedom",
    effort: "Front-end only: localStorage preference", effortKind: "frontend",
  },
  {
    id: "calendar-url", n: 7, title: "Calendar keeps your place",
    problem: "Week view, moved to 14–20 Dec, opened a page, pressed Back: it came back to Month view of the current month.",
    evidence: "Seen in live Coach: the URL never changes from /schedule and nothing is saved",
    fix: "View, week and filter live in the URL (?view=week&date=2026-12-14). Back restores it; ← → and T work; breadcrumb back to the exact week.",
    nielsen: "#3 User control · #6 Recognition · #7 Efficiency",
    effort: "Front-end only: URL query state + sessionStorage", effortKind: "frontend",
  },
  {
    id: "overlaps", n: 8, title: "Overlaps side by side",
    problem: "Overlapping events hide each other's titles; you can't see which sessions carry weightage.",
    evidence: "Problem board: 'Overlapping events hide titles' (4 upvotes), 'Highlight sessions that carry weightage' (3 upvotes)",
    fix: "Overlapping events sit in equal columns with full titles on hover/focus; graded sessions carry a weightage tag.",
    nielsen: "#1 Visibility · #4 Consistency",
    effort: "Front-end only: layout change; weightage already stored", effortKind: "frontend",
  },
  {
    id: "notifications", n: 9, title: "Notifications grouped",
    problem: "643 unread notifications in one flat feed; one grade change fires 2 notifications; a feedback form arrived labelled 'Quiz Uploaded'.",
    evidence: "Seen in live Coach: 643 unread · Problem board: 'Daily nudge for what's due' (4 upvotes)",
    fix: "Four sections (Act now, Grades digest, Classes and materials, Campus feed), duplicates merged, optional 8:00 AM digest.",
    nielsen: "#8 Minimalist · #1 Visibility",
    effort: "Front-end only: notification category already stored", effortKind: "frontend",
  },
];

export const noteById = (id: string) => JUDGE_NOTES.find((n) => n.id === id);
