export type ItemType = "Assignment" | "Quiz" | "Form" | "Coach Form" | "Metrics";

export type Submission = {
  by: string; // member name
  at: string; // "7 Dec, 9:14 PM"
  file: string;
};

export type Task = {
  id: string;
  course: string;
  courseCode?: string;
  title: string;
  type: ItemType;
  /** % of final grade, if graded */
  weight?: number;
  /** label when weight isn't a % (e.g. "Portfolio") */
  weightLabel?: string;
  graded: boolean;
  dueDay?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  mode: "individual" | "group" | "in-class" | "in-class-exam";
  term: "Term 3" | "Term 2";
  teamId?: string;
  /** Submission that already exists in Coach for this user or their team */
  submission?: Submission;
  totalPoints?: number;
  description?: string;
};

export const TASKS: Task[] = [
  {
    id: "pg-s6-research", course: "Product Growth", courseCode: "DTP7308",
    title: "Session 6 Independent Research (individual)", type: "Assignment",
    weight: 10, graded: true, dueDay: "2026-12-08", dueTime: "23:59", mode: "individual", term: "Term 3",
    totalPoints: 10,
    description: "Pick one product you use daily. Map its pricing tiers, what each tier fences off, and one discount you think erodes value. One page, plus sources.",
  },
  {
    id: "dm-group-1", course: "Digital Marketing - A", courseCode: "MAST7306",
    title: "Group Assignment 1", type: "Assignment",
    weight: 40, graded: true, dueDay: "2026-12-08", dueTime: "23:59", mode: "group", term: "Term 3",
    teamId: "team-nimbus", totalPoints: 40,
    submission: { by: "Riya Kapoor", at: "7 Dec, 9:14 PM", file: "team-nimbus-deck.pdf" },
    description: "In groups of 5–6, build a full-funnel campaign plan for a D2C brand of your choice: audience, channel mix, a 4-week content calendar and a measurement plan. Only one member needs to submit on behalf of the group. Submit a single PDF deck (max 20 slides). Late submissions lose 10% per day.",
  },
  {
    id: "pg-s7-research", course: "Product Growth", courseCode: "DTP7308",
    title: "Session 7 Independent Research", type: "Assignment",
    weight: 10, graded: true, dueDay: "2026-12-09", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 10,
  },
  {
    id: "pg-capstone", course: "Product Growth", courseCode: "DTP7308",
    title: "Capstone Boardroom Growth Bet (ODC)", type: "Assignment",
    weight: 45, graded: true, dueDay: "2026-12-10", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 45,
  },
  {
    id: "pg-s8-research", course: "Product Growth", courseCode: "DTP7308",
    title: "Session 8 Independent Research", type: "Assignment",
    weight: 10, graded: true, dueDay: "2026-12-10", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 10,
  },
  {
    id: "cep-teardown", course: "CEP – Product Management",
    title: "Product Teardown of the Month", type: "Assignment",
    weightLabel: "Portfolio", graded: true, dueDay: "2026-12-10", dueTime: "23:59", mode: "group", term: "Term 3",
    teamId: "team-cep",
    description: "Tear down one product's onboarding flow: screenshots, the job it's hired for, three friction points and one experiment you'd run. Any team member can upload; it counts for the whole team.",
  },
  {
    id: "mr-field-notes", course: "Market Research", courseCode: "SAMA7303",
    title: "Netflix ethnography field notes", type: "Assignment",
    weight: 15, graded: true, dueDay: "2026-12-12", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 15,
  },
  {
    id: "fm-dcf-model", course: "Financial Modelling - A", courseCode: "FIFI7303",
    title: "DCF model build", type: "Assignment",
    weight: 20, graded: true, dueDay: "2026-12-14", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 20,
  },
  {
    id: "mac-ps4", course: "Macroeconomics - A", courseCode: "MAST7308",
    title: "Problem set 4: monetary transmission", type: "Quiz",
    weight: 10, graded: true, dueDay: "2026-12-15", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 10,
  },
  {
    id: "ml-capstone", course: "Makers Lab", courseCode: "DTP7307",
    title: "Capstone Project", type: "Assignment",
    weight: 30, graded: true, dueDay: "2026-12-31", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 30,
  },
  {
    id: "hrm-participation", course: "Human Resource Management - B", courseCode: "MAST7307",
    title: "Class Participation", type: "Assignment",
    weight: 30, graded: true, mode: "in-class", term: "Term 3",
  },
  {
    id: "pg-reflection", course: "Product Growth", courseCode: "DTP7308",
    title: "Reflection Journal (post every session, individual)", type: "Assignment",
    weight: 5, graded: true, dueDay: "2026-11-21", dueTime: "23:59", mode: "individual", term: "Term 3", totalPoints: 5,
  },
  {
    id: "aib-exam1", course: "AI In Business - 3", courseCode: "DTP7306",
    title: "Exam 1", type: "Assignment",
    weight: 20, graded: true, dueDay: "2026-12-05", dueTime: "11:15", mode: "in-class-exam", term: "Term 3",
  },
  {
    id: "stats-test3", course: "Statistics For Business (Term 2)",
    title: "Test 3", type: "Quiz", graded: true, dueDay: "2026-11-18", mode: "individual", term: "Term 2",
  },
  {
    id: "stats-best2", course: "Statistics For Business (Term 2)",
    title: "Test – Best 2 of 3", type: "Quiz", graded: true, dueDay: "2026-11-19", mode: "individual", term: "Term 2",
  },
  {
    id: "dropship-metrics", course: "Dropshipping Challenge All Assignments",
    title: "Metrics Submission 7/7", type: "Metrics", graded: false, dueDay: "2026-09-21", mode: "individual", term: "Term 2",
  },
];

export const taskById = (id: string) => TASKS.find((t) => t.id === id);

/* ---------------- Teams (fictional) ---------------- */

export type Team = {
  id: string;
  name: string;
  members: string[]; // includes "Aarav"
  code: string;
  section: string;
  source: "coach" | "sheet";
};

export const TEAMS: Team[] = [
  {
    id: "team-nimbus", name: "Team Nimbus", source: "coach", code: "NMB7Q2", section: "Section A",
    members: ["Aarav Sharma", "Riya Kapoor", "Arjun Mehta", "Sana Qureshi", "Dev Malhotra"],
  },
  {
    id: "team-cep", name: "Teardown Crew", source: "coach", code: "NIM8Q4", section: "Section A",
    members: ["Aarav Sharma", "Ishaan Rao", "Meera Iyer", "Kabir Sethi"],
  },
];

export const teamById = (id?: string) => TEAMS.find((t) => t.id === id);

export const initials = (name: string) =>
  name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
