export type NotifSection = "act" | "grades" | "classes" | "campus";

export type Notif = {
  id: string;
  section: NotifSection;
  tag: "Assignment" | "Grades" | "Form" | "Team" | "Material" | "Session" | "Feed" | "Event";
  title: string;
  body?: string;
  time: string;
  href?: string;
  /** merged duplicates count (e.g. one grade change fired 2 notifications) */
  merged?: number;
};

export const UNREAD_TOTAL = 643;

export const NOTIF_SECTIONS: { id: NotifSection; title: string; hint: string }[] = [
  { id: "act", title: "Act now", hint: "Things only you can do, due soon" },
  { id: "grades", title: "Grades", hint: "Scores and feedback, grouped per course" },
  { id: "classes", title: "Classes and materials", hint: "Uploads and reminders for your sessions" },
  { id: "campus", title: "Campus feed and events", hint: "Clubs, events and posts. Nothing here needs you." },
];

export const NOTIFS: Notif[] = [
  { id: "n1", section: "act", tag: "Assignment", title: "Session 6 Independent Research is due tonight", body: "Product Growth · Counts 10% · 11:59 PM", time: "8:00 AM", href: "/assignments/pg-s6-research" },
  { id: "n2", section: "act", tag: "Form", title: "Course feedback: Product Growth (mid-term) is due Thu 10 Dec", body: "Required · about 3 minutes", time: "Yesterday", href: "/forms" },
  { id: "n3", section: "act", tag: "Team", title: "Ishaan Rao invited you to Teardown Crew", body: "CEP – Product Management · Product Teardown of the Month", time: "Yesterday", href: "/assignments/cep-teardown" },

  { id: "n4", section: "grades", tag: "Grades", title: "Operations and Supply Chain: 5 scores and 2 feedback updates", body: "Quiz 3 · Quiz 4 · Case write-up · Mid-term · Participation · 2 feedback notes", time: "3 Dec", merged: 7 },

  { id: "n5", section: "classes", tag: "Session", title: "Product Growth S6 starts in 1 hour", body: "9:00 AM · Room 705, SEED", time: "8:00 AM", href: "/sessions/pg-s6" },
  { id: "n6", section: "classes", tag: "Material", title: "Pre-read uploaded: Pricing & packaging (Product Growth)", time: "Yesterday", href: "/sessions/pg-s6" },
  { id: "n7", section: "classes", tag: "Material", title: "Post-class material: Lecture Lens notes for S5 (Product Growth)", time: "Yesterday", href: "/sessions/pg-s6" },
  { id: "n8", section: "classes", tag: "Material", title: "Deck uploaded: Netflix ethnography (Market Research)", time: "Yesterday", href: "/sessions/mr-netflix" },
  { id: "n9", section: "classes", tag: "Material", title: "Pre-read uploaded: DCF template walkthrough (Financial Modelling)", time: "6 Dec", href: "/sessions/fm-dcf" },
  { id: "n10", section: "classes", tag: "Session", title: "Room change: AI In Business moves to Room 705", body: "Tue 8 Dec · 4:30 PM", time: "6 Dec", href: "/sessions/aib-s12" },

  { id: "n11", section: "campus", tag: "Feed", title: "HROS Club posted photos from The Human Factor", time: "Yesterday" },
  { id: "n12", section: "campus", tag: "Event", title: "Case Union 4.0 starts in 6 hours", time: "Yesterday" },
  { id: "n13", section: "campus", tag: "Feed", title: "Sports council: Interfrat Basketball fixtures are out", time: "6 Dec" },
  { id: "n14", section: "campus", tag: "Event", title: "Growth Beyond Campus talk: registrations open", time: "5 Dec" },
  { id: "n15", section: "campus", tag: "Feed", title: "Library: extended hours during exam week", time: "5 Dec" },
];

/** What the current Coach feed looks like: one flat list, duplicates, wrong labels. */
export const BEFORE_NOTIFS: { title: string; tag: string; time: string }[] = [
  { title: "Fireside chat feedback form", tag: "Quiz Uploaded", time: "10 min ago" },
  { title: "Score updated: Quiz 3", tag: "Feed", time: "3 Dec" },
  { title: "Score updated: Quiz 3", tag: "Feed", time: "3 Dec" },
  { title: "Case Union 4.0 starts in 6 hours", tag: "Event", time: "Yesterday" },
  { title: "Session 6 Independent Research uploaded", tag: "Feed", time: "2 Dec" },
  { title: "HROS Club posted photos", tag: "Feed", time: "Yesterday" },
  { title: "Score updated: Case write-up", tag: "Feed", time: "3 Dec" },
  { title: "Feedback updated: Case write-up", tag: "Feed", time: "3 Dec" },
];
