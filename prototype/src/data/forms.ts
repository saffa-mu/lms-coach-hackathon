export type FormItem = {
  id: string;
  title: string;
  source: string; // club / course that sent it
  kind: "feedback" | "registration";
  required: boolean;
  /** visible = for events you attended or open to all; hidden = events you didn't attend */
  audience: "everyone" | "attended" | "not-attended";
  dueDay: string;
  dueTime?: string;
  closesLabel?: string;
  blurb?: string;
};

export const FORMS: FormItem[] = [
  // Required (2)
  {
    id: "f-pg-midterm", title: "Course feedback: Product Growth (mid-term)", source: "Product Growth",
    kind: "feedback", required: true, audience: "everyone", dueDay: "2026-12-10", dueTime: "23:59",
    blurb: "8 questions · about 3 minutes · anonymous to faculty",
  },
  {
    id: "f-mr-netflix", title: "Session feedback: Market Research, Netflix ethnography", source: "Market Research",
    kind: "feedback", required: true, audience: "everyone", dueDay: "2026-12-09", dueTime: "23:59",
    blurb: "4 questions · about 1 minute",
  },
  // Optional, visible (4)
  {
    id: "f-hros", title: "The Human Factor by HROS Club", source: "HROS Club",
    kind: "feedback", required: false, audience: "attended", dueDay: "2026-12-09", closesLabel: "closes 9 Dec",
    blurb: "You attended on 5 Dec",
  },
  {
    id: "f-fireside", title: "Fireside chat with a startup co-founder", source: "Entrepreneurship Cell",
    kind: "feedback", required: false, audience: "attended", dueDay: "2026-12-11", closesLabel: "closes 11 Dec",
    blurb: "You attended on 4 Dec",
  },
  {
    id: "f-coach-qa", title: "Coach LMS: Student Feedback & Q&A", source: "Coach team",
    kind: "feedback", required: false, audience: "everyone", dueDay: "2026-12-12", closesLabel: "closes 12 Dec",
    blurb: "Open to all students",
  },
  {
    id: "f-global-imm", title: "Global Immersion registration", source: "Global Programs Office",
    kind: "registration", required: false, audience: "everyone", dueDay: "2026-12-12", closesLabel: "closes 12 Dec",
    blurb: "Study at Imperial College London, 8 weeks",
  },
  // Hidden: events Aarav didn't attend (3)
  {
    id: "f-focos", title: "Free Period by FOCOS club", source: "FOCOS Club",
    kind: "feedback", required: false, audience: "not-attended", dueDay: "2026-12-07", closesLabel: "closes 7 Dec",
  },
  {
    id: "f-fc26", title: "FC 26 Intercollegiate 2v2 Championship by SMG club", source: "SMG Club",
    kind: "feedback", required: false, audience: "not-attended", dueDay: "2026-12-07", closesLabel: "closes 7 Dec",
  },
  {
    id: "f-vip", title: "VIP Deck Validation Mixer", source: "Pre-Seed Challenge",
    kind: "feedback", required: false, audience: "not-attended", dueDay: "2026-11-20", closesLabel: "closed 20 Nov",
  },
];
