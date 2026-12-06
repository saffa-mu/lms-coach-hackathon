export type EventKind = "session" | "event" | "assessment" | "holiday";

export type Materials = {
  preRead?: string;
  deck?: string;
  recording?: string | null; // null = "available after class"
  notes?: string; // Lecture Lens summary
};

export type CalEvent = {
  id: string;
  kind: EventKind;
  courseCode?: string;
  title: string; // course name for sessions, event name otherwise
  subtitle?: string; // session title
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  room?: string;
  weightTag?: string; // e.g. "Capstone presentations · 45%"
  materials?: Materials;
  linkedTaskId?: string;
};

const S = (
  id: string,
  courseCode: string,
  title: string,
  date: string,
  start: string,
  end: string,
  extra: Partial<CalEvent> = {},
): CalEvent => ({ id, kind: "session", courseCode, title, date, start, end, room: "Room 705", ...extra });

const SLOT = {
  a: ["09:00", "11:00"],
  b: ["11:15", "13:15"],
  c: ["14:15", "16:15"],
  d: ["16:30", "18:00"],
} as const;

const FM = "Financial Modelling - A";
const MAC = "Macroeconomics - A";
const PG = "Product Growth";
const ML = "Makers Lab";
const DM = "Digital Marketing - A";
const AIB = "AI In Business - 3";
const SOS = "Science Of Selling - B";
const MR = "Market Research";
const HRM = "Human Resource Management - B";
const B2B = "B2B Marketing";

const CODE: Record<string, string> = {
  [FM]: "FIFI7303", [MAC]: "MAST7308", [PG]: "DTP7308", [ML]: "DTP7307", [DM]: "MAST7306",
  [AIB]: "DTP7306", [SOS]: "SAMA7304", [MR]: "SAMA7303", [HRM]: "MAST7307", [B2B]: "SAMA7306",
};

/** Quick builder for ordinary slots. */
function day(date: string, slots: [keyof typeof SLOT, string, Partial<CalEvent>?][]): CalEvent[] {
  return slots.map(([slot, course, extra], i) =>
    S(`${date}-${slot}-${i}`, CODE[course], course, date, SLOT[slot][0], SLOT[slot][1], {
      subtitle: `Session · ${course}`,
      ...(course === HRM ? { weightTag: "Class participation · 30%" } : {}),
      ...extra,
    }),
  );
}

export const EVENTS: CalEvent[] = [
  // ---- Week of 30 Nov (lighter, for browsing) ----
  ...day("2026-11-30", [["b", FM], ["c", AIB], ["d", HRM]]),
  ...day("2026-12-01", [["a", MR], ["c", DM]]),
  ...day("2026-12-02", [["a", PG, { subtitle: "S4 · Which users should we grow first, and why them?" }], ["c", MAC]]),
  ...day("2026-12-03", [["a", PG, { subtitle: "S5 · Where does our growth actually come from?" }], ["c", SOS]]),
  ...day("2026-12-04", [["b", ML], ["c", B2B]]),

  // ---- Week of 7 Dec ----
  ...day("2026-12-07", [["a", FM], ["b", HRM], ["c", SOS], ["d", DM]]),
  // Today: Tue 8 Dec
  S("pg-s6", "DTP7308", PG, "2026-12-08", "09:00", "11:00", {
    subtitle: "S6 · What should we charge, how should we package it, and what must never be discounted?",
    room: "Room 705, SEED",
    materials: {
      preRead: "Pricing & packaging pre-read (12 pages)",
      deck: "S6 deck: Pricing, packaging, discount guardrails",
      recording: null,
      notes: "Lecture Lens notes from S5: growth loops, retention curves, 3 key takeaways",
    },
    linkedTaskId: "pg-s6-research",
  }),
  S("mr-netflix", "SAMA7303", MR, "2026-12-08", "11:15", "13:15", {
    subtitle: "Netflix ethnography: what viewers do vs what they say",
    materials: {
      preRead: "Ethnography field guide (8 pages)",
      deck: "Netflix ethnography deck",
      recording: null,
      notes: "Lecture Lens notes: interview vs observation, 5 biases to avoid",
    },
    linkedTaskId: "mr-field-notes",
  }),
  S("fm-dcf", "FIFI7303", FM, "2026-12-08", "14:15", "16:15", {
    subtitle: "Building a three-statement DCF from scratch",
    materials: {
      preRead: "DCF template walkthrough",
      deck: "DCF build deck",
      recording: null,
      notes: "Lecture Lens notes: WACC, terminal value sanity checks",
    },
    linkedTaskId: "fm-dcf-model",
  }),
  S("aib-s12", "DTP7306", AIB, "2026-12-08", "16:30", "18:00", {
    subtitle: "Agents in operations: where automation pays back",
    materials: {
      preRead: "Case: AI agents at a logistics firm",
      deck: "Agents in operations deck",
      recording: null,
      notes: "Lecture Lens notes: build vs buy for AI tooling",
    },
  }),
  S("pg-s7", "DTP7308", PG, "2026-12-09", "09:00", "11:00", {
    subtitle: "S7 · Which 3 experiments should we run next week, and what evidence is good enough to ship?",
    linkedTaskId: "pg-s7-research",
  }),
  ...day("2026-12-09", [["b", MAC], ["c", ML], ["d", B2B]]),
  S("pg-s8", "DTP7308", PG, "2026-12-10", "09:00", "11:00", {
    subtitle: "S8 · How do you win growth internally when stakeholders disagree?",
    linkedTaskId: "pg-s8-research",
  }),
  ...day("2026-12-10", [["b", DM], ["c", HRM], ["d", MR]]),
  S("pg-s9", "DTP7308", PG, "2026-12-11", "09:00", "13:15", {
    subtitle: "S9 · Given limited time and imperfect data, what growth strategy and 90-day plan would you bet on?",
    weightTag: "Capstone presentations · 45%",
    linkedTaskId: "pg-capstone",
  }),
  ...day("2026-12-11", [["c", MAC], ["d", SOS]]),
  { id: "case-union", kind: "event", title: "Case Union 4.0", subtitle: "Inter-college case competition", date: "2026-12-12", start: "10:00", end: "17:00" },

  // ---- Week of 14 Dec ----
  ...day("2026-12-14", [["a", MAC], ["b", FM], ["c", AIB], ["d", HRM]]),
  ...day("2026-12-15", [["a", MR], ["b", DM], ["c", SOS], ["d", ML]]),
  ...day("2026-12-16", [["a", B2B], ["b", MAC], ["c", FM], ["d", MR]]),
  { id: "vip-mixer", kind: "event", title: "VIP Deck Validation Mixer", subtitle: "Pre-Seed Challenge", date: "2026-12-16", start: "14:15", end: "18:30" },
  ...day("2026-12-17", [["a", HRM], ["c", DM], ["d", FM]]),
  {
    id: "aib-exam2", kind: "assessment", courseCode: "DTP7306", title: "AI In Business - 3", subtitle: "Exam 2 (in class)",
    date: "2026-12-17", start: "11:15", end: "13:15", room: "Exam Hall 2", weightTag: "Exam 2 · 20%",
  },
  ...day("2026-12-18", [["a", ML], ["b", MR], ["c", MAC]]),
  // Overlapping events on Fri 18 Dec
  S("b2b-1218", "SAMA7306", B2B, "2026-12-18", "16:30", "18:00", { subtitle: "Account-based marketing for enterprise deals" }),
  { id: "immersion-info", kind: "event", title: "Industry Immersion info session", subtitle: "Careers office", date: "2026-12-18", start: "16:30", end: "17:30", room: "Auditorium" },
  { id: "growth-talk", kind: "event", title: "Growth Beyond Campus talk", subtitle: "Alumni speaker series", date: "2026-12-18", start: "17:00", end: "18:00", room: "Room 402" },
  { id: "interfrat", kind: "event", title: "Interfrat Basketball", subtitle: "Sports council", date: "2026-12-20", start: "13:00", end: "20:00", room: "Sports complex" },

  // ---- Later December (month view) ----
  ...day("2026-12-21", [["a", MR], ["c", FM]]),
  ...day("2026-12-22", [["b", FM], ["c", MAC]]),
  ...day("2026-12-23", [["a", MR], ["c", ML]]),
  ...day("2026-12-24", [["b", MAC]]),
  { id: "xmas", kind: "holiday", title: "Christmas", subtitle: "Campus holiday", date: "2026-12-25", start: "09:00", end: "18:00" },
  ...day("2026-12-28", [["a", DM], ["c", AIB]]),
  ...day("2026-12-29", [["b", MR]]),
  ...day("2026-12-30", [["a", ML], ["c", MAC]]),
  {
    id: "ml-capstone", kind: "assessment", courseCode: "DTP7307", title: "Makers Lab", subtitle: "Capstone Project demo day",
    date: "2026-12-31", start: "11:15", end: "13:15", weightTag: "Capstone · 30%",
  },
];

export const eventsOn = (date: string) =>
  EVENTS.filter((e) => e.date === date).sort((a, b) => a.start.localeCompare(b.start));

export const eventById = (id: string) => EVENTS.find((e) => e.id === id);

/** Today's classes (sessions only) in time order. */
export const sessionsOn = (date: string) => eventsOn(date).filter((e) => e.kind === "session" || e.kind === "assessment");
