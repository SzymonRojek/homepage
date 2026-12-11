import { githubUserName } from "./githubUserName";
import { siteGates, sitePipeline } from "./pipelineData";

export type ProjectCategory = "Testing" | "Other";

export interface Decision {
  decision: string;
  why: string;
  tradeOff: string;
}

export type QualityArea =
  "Testing" | "Performance" | "Accessibility" | "Security";

// A CI pipeline drawn as a terminal in a tester view.
export interface Pipeline {
  name: string;
  checks: string[];
  result: string;
  badgeURL: string;
  workflowURL: string;
  testsURL: string;
  // The test strategy: risks, traceability, exit criteria (docs/test-strategy.md).
  strategyURL: string;
}

// How the problem was solved, in the order an employer asks about it:
// the brief, what the market already offers, the solution and its value.
export interface Story {
  brief: string;
  // Column heading for what already exists, e.g. "Spreadsheet and Gmail".
  researchAgainst: string;
  research: { market: string; mine: string }[];
  solution: string[];
  value: string[];
  // An honest limit or next step, shown under the value.
  nextStep?: string;
}

// One side of a project: how it was built, or how it was tested.
export interface Lens {
  headline: string;
  points: string[];
  stack: string[];
  // Shown instead of (or after) the points, as live evidence.
  pipeline?: Pipeline;
}

// An in-depth write-up. Projects without one show as a short tile, so a case
// study appears on the page as soon as this is filled in.
export interface CaseStudy {
  // The problem in one or two sentences, visible without expanding.
  summary: string;
  // Shown first, right under the title.
  story?: Story;
  // The same project seen by a developer and by a tester, shown side by side.
  developer: Lens;
  tester: Lens;
  problem: string[];
  constraints: string[];
  diagrams: { title: string; steps: string[] }[];
  decisions: Decision[];
  quality: { area: QualityArea; text: string }[];
}

// One CI gate: what it checks, and about how long it takes on GitHub's
// runners, in seconds. Runs differ (the end-to-end tests took from 74 to
// 128 seconds over the 15 runs to 2026-12-01), so this is a typical time,
// never one run's, and the card shows it rounded and marked as about
// ("~15s", "~2 min", "<1s" under a second): see took.ts beside the list.
export interface Gate {
  name: string;
  seconds: number;
}

// CI gates in the order the workflow runs them, and what follows when all
// pass. Each one must be a check CI really enforces.
export interface Gates {
  checks: Gate[];
  result: string;
}

export interface Stat {
  value: string;
  label: string;
}

// One screenshot at two widths: the large one for 2x screens, the small one
// for the rest.
export interface Shot {
  src: string;
  small: string;
}

// The running app, as the card shows it: the same screen on a desktop and on
// a phone, each in the app's light and dark theme, so the card shows the
// pair that matches the page's theme. Taken from the live demo (how, in
// .claude/rules/page-design.md): take them again when the app's screens
// change, and keep the alt texts true to what they show.
export interface Screens {
  desktopAlt: string;
  phoneAlt: string;
  light: { desktop: Shot; phone: Shot };
  dark: { desktop: Shot; phone: Shot };
}

export interface Project {
  title: string;
  // GitHub repository name under githubUserName.
  repo: string;
  language: string;
  description: string;
  category: ProjectCategory;
  demoUrl?: string;
  // A word of warning beside the demo link, where the hosting makes a
  // visitor wait: a recruiter who is told waits, one who isn't leaves.
  demoNote?: string;
  // Card: one sentence and three short facts in the same pattern on every
  // card: what it is, how it's tested, how quality is guarded. The full story
  // opens on click.
  teaser?: string;
  // The card's heading, when it differs from the project's full title (the
  // case study keeps the title): a sentence of its own, with no sentence
  // under it unless the project has a teaser, or the name alone.
  cardTitle?: string;
  facts?: string[];
  // In place of the facts: the CI gates the project passes, ticked one by
  // one as the card comes into view, then the deploy.
  gates?: Gates;
  // In place of the facts: a few numbers, large, each counted in the
  // project's repo. A count can fall when tests change, so recheck them
  // whenever the project changes.
  stats?: Stat[];
  // A short line over the name: what kind of project it is.
  tag?: string;
  // The one project shown large, across the row, with the other one under
  // it (since 2026-12-08; side by side until then).
  featured?: boolean;
  // Screenshots of the running app, at the foot of the featured card.
  screens?: Screens;
  caseStudy?: CaseStudy;
}

const homepageCaseStudy: CaseStudy = {
  summary:
    "My portfolio is also where I learn test automation: a React and TypeScript site that ships only when unit, end-to-end, accessibility, performance and security checks all pass.",
  story: {
    brief:
      "My first website, from 2021, was a learning project: it had no tests, and its project list could fail for a visitor. I rebuilt it as a place to learn test automation hands-on, with every change tested before it reaches the live site.",
    researchAgainst: "Before the rebuild",
    research: [
      {
        market:
          "Projects loaded from the GitHub API, which allows 60 requests an hour per address, so a visitor on a shared office network could see an error.",
        mine: "All content is static, so there is nothing to time out or rate-limit.",
      },
      {
        market: "No automated tests and no CI.",
        mine: "Every change passes unit, end-to-end, accessibility and Lighthouse checks before it can deploy.",
      },
      {
        market: "Reloading in dark mode flashed a white page.",
        mine: "The theme is painted before JavaScript loads.",
      },
      {
        market:
          "The HTML was empty until JavaScript ran, so search engines and AI tools that don't run it saw a blank page.",
        mine: "The build writes the whole page into the HTML, case studies included.",
      },
      {
        market:
          "Google Fonts blocked rendering, and the photo was three times larger than displayed.",
        mine: "A self-hosted font and a right-sized photo took mobile performance from 0.84 to 0.96.",
      },
    ],
    solution: [
      "Content in typed data files, built into static HTML at release time.",
      "A Playwright framework with page objects, one per part of the page; every assertion stays in the test that makes it.",
      "A protected main branch: changes reach the live site only through a pull request I review, so an AI coding assistant can't ship on its own.",
    ],
    value: [
      "Free hosting on GitHub Pages.",
      "No API calls, so a visitor never sees a loading or error state.",
      "Anyone can check the work themselves, through the public tests and the CI badge.",
    ],
  },
  developer: {
    headline: "A static React app with no API calls at runtime",
    points: [
      "React 19 with strict TypeScript, Redux Toolkit for the theme and styled-components with typed light and dark themes.",
      "The build renders the whole page into the HTML, and React takes that copy over in the browser instead of drawing it again.",
      "The theme follows the OS live, a saved choice wins, and it's painted before JavaScript loads, so a dark reload never flashes light.",
      "Fallback fonts are size-matched to the real ones, so the swap when they arrive moves nothing on the page.",
    ],
    stack: [
      "React 19",
      "TypeScript",
      "Redux Toolkit",
      "styled-components",
      "Vite",
      "GitHub Pages",
    ],
  },
  tester: {
    headline:
      "Every push runs this pipeline, and nothing deploys until it passes:",
    points: [
      "Playwright with the Page Object Model: one object per part of the page holds its locators and actions, and every assertion stays in the test.",
      "Each new test is first run against a deliberately broken copy of the page, to prove it fails when it should.",
      "After each deploy, the smoke tests run again against the live site.",
      "Stryker mutation testing checks that the unit tests catch changed code, not only run it.",
    ],
    pipeline: sitePipeline,
    stack: [
      "Vitest",
      "Testing Library",
      "Playwright",
      "axe",
      "Lighthouse CI",
      "Stryker",
      "GitHub Actions",
    ],
  },
  problem: [
    "A portfolio for test automation roles has to show the testing working, not only describe it.",
  ],
  constraints: [
    "Free static hosting on GitHub Pages at my own domain, with no server.",
    "One maintainer with limited time, so automation has to catch regressions.",
    "WCAG AA colour contrast in both the light and the dark theme.",
  ],
  diagrams: [
    {
      title: "Runtime: what a visitor's browser loads",
      steps: [
        "Content in TypeScript data files",
        "React components with light and dark themes",
        "Vite production build",
        "Whole page prerendered into the HTML",
        "Static files on GitHub Pages",
        "Browser: no API calls",
      ],
    },
    {
      title: "Delivery: every change goes through these gates",
      steps: [
        "Push to dev",
        "Dependency audit",
        "Lint and type check",
        "350+ unit tests with a 90% coverage gate",
        "Production build",
        "150+ Playwright tests and axe on desktop and mobile",
        "Lighthouse budgets",
        "Pull request to main, merged by me",
        "Deploy to GitHub Pages",
        "Smoke tests against the live site",
      ],
    },
  ],
  decisions: [
    {
      decision: "Static project data instead of the GitHub API",
      why: "Rate limits on shared networks could show recruiters an error.",
      tradeOff:
        "Descriptions are updated by hand. An end-to-end fixture fails if the page ever calls the GitHub API again.",
    },
    {
      decision:
        "Test pyramid: Vitest for logic and components, Playwright for real-browser behaviour, axe for accessibility",
      why: "Fast feedback on logic, and real confidence in what visitors see.",
      tradeOff:
        "End-to-end tests take a few minutes, so they cover only user-visible behaviour.",
    },
    {
      decision: "A 90% coverage gate that leaves out styles",
      why: "Coverage should measure logic, not CSS.",
      tradeOff: "Styles are checked by the end-to-end and axe tests instead.",
    },
    {
      decision: "Paint the theme before JavaScript loads",
      why: "Reloading in dark mode briefly flashed a light page.",
      tradeOff:
        "The background colours live in two places. A unit test keeps them in sync.",
    },
    {
      decision: "Prerender the page into the HTML at build time",
      why: "Search engines and AI tools that don't run JavaScript saw an empty page.",
      tradeOff:
        "Components must render without a browser. A unit test renders the page in Node and fails if one reaches for it.",
    },
    {
      decision: "Self-hosted font and a right-sized photo",
      why: "Google Fonts blocked rendering, and the photo was three times larger than displayed.",
      tradeOff:
        "Font updates are manual: the files live in the site and are preloaded in the HTML.",
    },
    {
      decision: "Page objects, with every assertion kept in the tests",
      why: "A locator that changes is fixed in one place, and a reader sees every check in the test itself.",
      tradeOff: "One more layer to read before a test makes sense.",
    },
    {
      decision: "Every new test proven against an injected bug",
      why: "A test that has never failed may not be able to.",
      tradeOff: "Each new test needs a second run against a broken build.",
    },
    {
      decision: "Smoke tests on the live site after each deploy",
      why: "Only the live site shows that the domain, the certificate and the hosting work.",
      tradeOff:
        "It runs after the deploy, so it reports a problem rather than prevents it.",
    },
    {
      decision: "Protected main branch with pull requests I merge myself",
      why: "Every push to main deploys. The rule also stops an AI coding assistant from shipping on its own.",
      tradeOff:
        "Even a one-line fix needs a pull request and a green pipeline.",
    },
  ],
  quality: [
    {
      area: "Testing",
      text: "Vitest and Testing Library cover logic and components. Playwright runs against the production build in desktop and mobile Chrome on every push, and in Safari on a desktop, an iPad and iPhones every two months (the smoke tests on an iPhone on every push), through page objects, one per part of the page, with named steps. Role-based locators also check that every control has an accessible name.",
    },
    {
      area: "Performance",
      text: "Lighthouse runs three times on every push and fails CI if the median performance score drops below 0.85 or layout shift goes above 0.1. Layout shift measured 0.001 (PageSpeed, 2026-10-18). The build also writes the whole page into the HTML, so it can be read without JavaScript, and in the light theme React takes it over as it is, so the photo isn't drawn twice.",
    },
    {
      area: "Accessibility",
      text: "axe scans the page in the light and dark themes with the case study expanded, and any serious or critical violation fails the build. Lighthouse accessibility must stay at 95 or above. The page uses semantic headings, landmarks and labelled lists.",
    },
    {
      area: "Security",
      text: "No secrets and no runtime API calls. The built page carries its own content security policy, with a hash for every inline script, since GitHub Pages cannot send headers, and an end-to-end test fails on any refusal the browser reports. npm audit fails CI on high-severity advisories in the code shipped to visitors, and Dependabot proposes updates every month. External links use rel=“noreferrer”. Development-only tools still carry some advisories, but they never reach the browser.",
    },
  ],
};

// The section's title on screen, two lines, each sentence in its side's
// colour: building in the code colour, testing in the testing colour. No
// full stops, as every big heading on the page. Then the intro.
export const projectsHeadline: { text: string; side: "code" | "test" }[] = [
  { text: "Built in my own time", side: "code" },
  { text: "Tested on every push", side: "test" },
];

export const projectsIntro =
  "I built this site to learn test automation hands-on: how a Playwright framework and a CI pipeline work on a live product. Its case study has two sides: how I built it, and how I proved it works.";

export const projects: Project[] = [
  {
    title: "This website: a live site with its own test framework",
    repo: "homepage",
    language: "TypeScript",
    category: "Testing",
    tag: "The site you're on",
    cardTitle: "Nothing ships unless every gate passes.",
    gates: siteGates,
    description:
      "Built in React and TypeScript and tested on every push: Vitest unit tests, Playwright end-to-end tests and axe accessibility scans run in GitHub Actions before every deploy.",
    caseStudy: homepageCaseStudy,
  },
];

export const repoUrl = (repo: string) =>
  `https://github.com/${githubUserName}/${repo}`;
