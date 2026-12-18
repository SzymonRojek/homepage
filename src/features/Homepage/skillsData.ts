// Short lines a group, plain text. Testing first: the profession, data
// and SQL lead. Only skills shown in my work or in the two case studies.
export const testingSkills = [
  "ETL & data migration testing",
  "Database testing & SQL reconciliation (T-SQL, SQL Server)",
  "Test design & test data preparation",
  "Exploratory testing & root-cause analysis",
  "AI-assisted testing",
];

export const automationSkills = [
  "Playwright & TypeScript",
  "API tests: Postman, Newman, supertest",
  "Vitest, Jest, Testing Library",
  "Mutation testing with Stryker",
  "Axe & Lighthouse",
  "Quality gates in GitHub Actions",
];

// Self-taught, as used in the two case studies.
export const programmingSkills = [
  "JavaScript, React, Redux, TypeScript",
  "Node.js & Express",
  "REST APIs",
];

// The testing I have done, as tags under the four groups: the terms a
// recruiter and their filter search for. Only these six since 2026-11-30,
// in the user's own order and words: the data ones that led the list from
// 2026-11-27 (ETL, Data migration, Database, Data quality, BI report) are
// named where they belong instead, ETL, migration and database testing in
// the Testing list above, data quality in How I test and the Power BI
// reports in Experience. Since 2026-12-18, at the user's word, each tag
// says in brackets what kind of thing it is, as a test strategy does: a
// test type, a test level, change-related testing or an interface layer,
// since "Functional" and "Integration" are not the same sort of word and a
// QA reader knows it. "System / End-to-end" carries both names of one
// level, as "End-to-end (E2E)" carried both spellings before it.
export const testTypes = [
  "Functional (test type)",
  "Accessibility (non-functional type)",
  "Integration (test level)",
  "System / End-to-end (test level)",
  "Regression & confirmation (change-related)",
  "API (interface layer)",
];

export const tools = [
  "Azure DevOps",
  "SQL Server Management Studio",
  "Power BI",
  "Postman",
  "Git",
  "GitHub Actions",
  "VS Code",
  "GitHub Copilot",
  "Claude",
];

export interface Language {
  name: string;
  level: string;
}

export const languages: Language[] = [
  { name: "Polish", level: "Native" },
  { name: "English", level: "Professional working proficiency" },
];
