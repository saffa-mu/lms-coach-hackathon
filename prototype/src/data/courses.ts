export type Course = {
  code: string;
  name: string;
  faculty: string; // fictional
  short: string;
};

export const COURSES: Course[] = [
  { code: "FIFI7303", name: "Financial Modelling - A", faculty: "Prof. Nikhil Varma", short: "Financial Modelling" },
  { code: "MAST7308", name: "Macroeconomics - A", faculty: "Prof. Leena Dsouza", short: "Macroeconomics" },
  { code: "DTP7308", name: "Product Growth", faculty: "Prof. Karan Bhatia", short: "Product Growth" },
  { code: "DTP7307", name: "Makers Lab", faculty: "Prof. Tara Menon", short: "Makers Lab" },
  { code: "MAST7306", name: "Digital Marketing - A", faculty: "Prof. Rohan Khanna", short: "Digital Marketing" },
  { code: "DTP7306", name: "AI In Business - 3", faculty: "Prof. Ananya Rao", short: "AI In Business" },
  { code: "SAMA7304", name: "Science Of Selling - B", faculty: "Prof. Vikram Joshi", short: "Science Of Selling" },
  { code: "SAMA7303", name: "Market Research", faculty: "Prof. Priya Nair", short: "Market Research" },
  { code: "MAST7307", name: "Human Resource Management - B", faculty: "Prof. Sameer Gupta", short: "Human Resource Mgmt" },
  { code: "SAMA7306", name: "B2B Marketing", faculty: "Prof. Isha Kulkarni", short: "B2B Marketing" },
];

export const courseByCode = (code: string): Course | undefined =>
  COURSES.find((c) => c.code.toLowerCase() === code.toLowerCase());
