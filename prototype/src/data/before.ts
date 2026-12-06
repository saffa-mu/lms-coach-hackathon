import type { ItemType } from "@/data/tasks";

/**
 * "Current Coach" replay data (BUILD_PROMPT §5 Before-mode). Reproduces what was seen in
 * the live app on 6 Dec 2026, shifted to the demo clock. Rendered with the same components.
 */
export type BeforeItem = {
  id: string;
  type: ItemType;
  course: string;
  title: string;
  chip: string;
  red: boolean;
};

export const BEFORE_TODAY: BeforeItem[] = [
  { id: "b-t1", type: "Assignment", course: "Product Growth", title: "Session 6 Independent Research (individual)", chip: "Due Today • 11:59 PM", red: false },
  { id: "b-t2", type: "Assignment", course: "Digital Marketing - A", title: "Group Assignment 1", chip: "Due Today • 11:59 PM", red: false },
];

export const BEFORE_UPCOMING: BeforeItem[] = [
  { id: "b-u1", type: "Coach Form", course: "", title: "The Human Factor by HROS Club - Feedback Form", chip: "Due Tomorrow • 11:59 PM", red: false },
  { id: "b-u2", type: "Coach Form", course: "", title: "Free Period by FOCOS club- Feedback Form", chip: "Due Tomorrow • 11:59 PM", red: false },
  { id: "b-u3", type: "Coach Form", course: "", title: "FC 26 Intercollegiate 2v2 Championship by SMG club- Feedback Form", chip: "Due Tomorrow • 11:59 PM", red: false },
  { id: "b-u4", type: "Coach Form", course: "Study at Imperial College London 8 weeks, earn a globally r...", title: "Global Immersion - Registration form", chip: "Due 12 Dec • 11:59 PM", red: false },
  { id: "b-u5", type: "Assignment", course: "Product Growth", title: "Session 7 Independent Research", chip: "Due 9 Dec", red: false },
  { id: "b-u6", type: "Coach Form", course: "Market Research", title: "Session feedback - Netflix ethnography", chip: "Due 9 Dec", red: false },
  { id: "b-u7", type: "Assignment", course: "Product Growth", title: "Session 8 Independent Research", chip: "Due 10 Dec", red: false },
  { id: "b-u8", type: "Assignment", course: "Product Growth", title: "Capstone Boardroom Growth Bet (ODC)", chip: "Due 10 Dec", red: false },
  { id: "b-u9", type: "Coach Form", course: "Product Growth", title: "Course Feedback - Mid Term", chip: "Due 10 Dec", red: false },
  { id: "b-u10", type: "Assignment", course: "CEP – Product Management", title: "Product Teardown of the Month", chip: "Due 10 Dec", red: false },
  { id: "b-u11", type: "Assignment", course: "Market Research", title: "Netflix ethnography field notes", chip: "Due 12 Dec", red: false },
  { id: "b-u12", type: "Assignment", course: "Financial Modelling - A", title: "DCF model build", chip: "Due 14 Dec", red: false },
  { id: "b-u13", type: "Quiz", course: "Macroeconomics - A", title: "Problem set 4", chip: "Due 15 Dec", red: false },
  { id: "b-u14", type: "Assignment", course: "Makers Lab", title: "Capstone Project", chip: "Due 31 Dec", red: false },
];

export const BEFORE_OVERDUE: BeforeItem[] = [
  { id: "b-o1", type: "Assignment", course: "AI In Business - 3", title: "Exam 1", chip: "Overdue • 3 days", red: true },
  { id: "b-o2", type: "Assignment", course: "Product Growth", title: "Reflection Journal (post Every Session - Individual Deliverable)", chip: "Due 21 Nov", red: true },
  { id: "b-o3", type: "Form", course: "VIP - Pre-Seed Challenge All Sessions", title: "Vip Deck Validation Mixer", chip: "Due 20 Nov", red: true },
  { id: "b-o4", type: "Quiz", course: "Statistics For Business", title: "Test 3", chip: "Due 18 Nov", red: true },
  { id: "b-o5", type: "Quiz", course: "Statistics For Business", title: "Test - Best 2 of 3", chip: "Due 19 Nov", red: true },
  { id: "b-o6", type: "Metrics", course: "Dropshipping Challenge All Assign...", title: "Metrics Submission - 7/7", chip: "Due 21 Sep", red: true },
];

export const BEFORE_FEEDBACK: BeforeItem[] = [
  { id: "b-f1", type: "Coach Form", course: "Fireside Chat · EVENT FEEDBACK", title: "Fireside chat with a startup co-founder", chip: "Overdue • 2 days", red: true },
  { id: "b-f2", type: "Coach Form", course: "Club Events · EVENT FEEDBACK", title: "Coach LMS: Student Feedback & Q&A", chip: "Overdue • 3 days", red: true },
  { id: "b-f3", type: "Coach Form", course: "HROS Club · EVENT FEEDBACK", title: "The Human Factor by HROS Club", chip: "Overdue • 1 day", red: true },
  { id: "b-f4", type: "Coach Form", course: "FOCOS Club · EVENT FEEDBACK", title: "Free Period by FOCOS club", chip: "Overdue • 1 day", red: true },
  { id: "b-f5", type: "Coach Form", course: "SMG Club · EVENT FEEDBACK", title: "FC 26 Intercollegiate 2v2 Championship", chip: "Overdue • 1 day", red: true },
];
