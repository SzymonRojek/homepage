export interface Job {
  role: string;
  company: string;
  // Where, on its own line under the company, a little smaller (since
  // 2026-12-02; it followed the company's name after a comma until then).
  location: string;
  details: string;
  // Shown once, in the label over the section (experienceLabel), not by
  // the job itself since 2026-12-02: a second job would need its own place
  // for it again.
  period: string;
  // Only what "How I test" and "How I use AI" don't already
  // say: mapping, SQL and root cause live in the first, every AI claim in the
  // second.
  points: string[];
}

// The section's big line, a fact where the other sections open on a line of
// mine: someone scrolling fast reads the large type alone, and this is what
// the work was. "data migration" is set in the accent. It said how long too,
// "4 years in financial data migration", until 2026-12-02, when the user had
// the years taken out: the bio says "Four years", and the label over this
// line gives the dates.
export const experienceHeadline = {
  text: "Financial data migration",
  highlight: "data migration",
};

export const jobs: Job[] = [
  {
    role: "Test Engineer",
    company: "Equiniti",
    location: "Worthing, UK",
    details: "Financial services and shareholder registry",
    period: "Nov 2022 – Dec 2026",
    points: [
      "Validated financial and shareholder data across migration and ETL projects, including conversion and deconversion, from the first test load through to go-live.",
      "Worked across share dealing, dividends, corporate actions, tax, payments and reconciliation in the registry's data.",
      // From the CV (2026-11-21): no section named Power BI.
      "Validated Power BI reports and dashboards against the SQL Server data behind them and the business rules.",
      "Estimated effort and worked in an Agile team with developers, architects and stakeholders.",
      "Reviewed colleagues' test cases, SQL and mapping logic, and helped new joiners with migration setup and mapping rules.",
      // From the Data QA CV (2026-11-27).
      "Worked under regulatory, security and data protection requirements for personal and financial data.",
    ],
  },
];

export interface EducationItem {
  title: string;
  detail: string;
  // When it started or happened; "Now" for what I'm working on.
  year: string;
  // The one thing I'm working on now, shown large as "Next up".
  next?: boolean;
}

// Newest first, by the date each one started.
export const education: EducationItem[] = [
  {
    title: "ISTQB Certified Tester, Foundation Level",
    detail: "Preparing for the exam now.",
    year: "Now",
    next: true,
  },
  {
    title: "Microsoft AI courses",
    detail: "Generative AI, Copilot, responsible AI",
    year: "2026",
  },
  {
    title: "Artificial Intelligence course",
    detail: "John Paul II Catholic University of Lublin",
    year: "2025",
  },
  {
    title: "LinkedIn Learning",
    detail: "Programming, testing and AI, alongside my job",
    year: "2023 – now",
  },
  {
    title: "React School",
    detail: "React workshops, final exam passed",
    year: "2022",
  },
];

// The small label over the section's big line since 2026-12-02 (the user's
// pick from a mock-up of proposals, "proposal 4"): the section's name and
// the job's period, in the system's monospace, which decodes into place as
// it comes into view. Every other section opens on its big line alone (the
// small labels over them went on 2026-11-29); this one and the hero's are
// the two left. Built from the job, so the dates cannot drift apart.
export const experienceLabel = `Experience \u00b7 ${jobs[0].period}`;
