import type { Gates, Pipeline } from "./projectsData";
import { pagePath } from "../../ThisSite/routes";

const repositoryURL = "https://github.com/SzymonRojek/homepage";

// The CI gates of this site, shown in the homepage case study's tester view.
// The test counts are floors, so they stay true as tests are added: 376
// unit tests and 161 Playwright tests (274 runs across the desktop and
// mobile projects) when counted on 2026-12-02, after the proposals that
// brought the page to life and the footer's typing (325 and 142 on
// 2026-11-30). `npm run test:count` counts both (the unit tests from a
// real run, since `vitest list` leaves out the cases of it.each). Count again
// when either changes by much, here, in siteGates, in projectsData and in
// the README.
export const sitePipeline: Pipeline = {
  name: ".github/workflows/ci.yml",
  checks: [
    "ESLint, Prettier and a strict TypeScript type check",
    "350+ Vitest unit and component tests with a 90% coverage gate",
    "150+ Playwright tests on desktop and mobile, with axe scans of both themes",
    "Lighthouse budgets on the median of three runs",
    "npm audit on every push and monthly Dependabot updates",
    "A fixture that fails any test calling the GitHub API",
  ],
  result:
    "Every check passes → deploy to GitHub Pages → smoke tests on the live site",
  badgeURL: `${repositoryURL}/actions/workflows/ci.yml/badge.svg`,
  workflowURL: `${repositoryURL}/actions/workflows/ci.yml`,
  testsURL: `${repositoryURL}/tree/main/e2e`,
  // The strategy's pages on this site, since 2026-12-11 (until then
  // docs/test-strategy.md on GitHub): its first page, since the hub this
  // pointed at went on 2026-12-13. Nothing renders this while the case
  // study is off the site (the same day), but it waits with it.
  strategyURL: pagePath("risks"),
};

// The same gates, short, on this site's project card, in the order ci.yml
// runs them: the 90% gate is the coverage threshold in vite.config.ts and
// the median of 3 is numberOfRuns in lighthouserc.json.
//
// Beside each, about how long it takes (since 2026-12-02, at the user's
// word, with a spinner while a gate runs): the median of its steps over the
// 15 successful runs on main from 2026-11-06 to 2026-12-01, which the card
// rounds. The ranges, for when they drift: the audit 0 to 1 second; lint,
// the formatting check and the type check together 10 to 16 (median 12);
// Vitest 5 to 12 (8); the build 1 to 2 (1); Playwright 74 to 128 (95,
// "~2 min", and growing with the suite); Lighthouse 34 to 50 (45). The page asks GitHub nothing, so these are written
// down, not fetched: work them out again, from several runs and never from
// one, when the pipeline changes by much, as with the counts above.
export const siteGates: Gates = {
  checks: [
    { name: "npm audit", seconds: 0.5 },
    { name: "ESLint + Prettier + TypeScript", seconds: 12 },
    { name: "Vitest · 350+ tests · 90% coverage gate", seconds: 8 },
    { name: "Production build", seconds: 1 },
    { name: "Playwright + axe · 150+ tests · desktop & mobile", seconds: 95 },
    { name: "Lighthouse budgets · median of 3", seconds: 45 },
  ],
  result: "Deploy to GitHub Pages",
};
