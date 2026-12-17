// CONTENT: how this site is tested, as pages of their own under /this-site/
// (since 2026-12-11, at the user's word): five pages, in the order the work
// happens, with a hub over them until 2026-12-13, when he had that page
// removed. This file is the test strategy's one home; README.md and
// docs/test-strategy.md point here. Every fact in it is checked in this
// repository (the configs, the workflows, the specs); a dated result goes
// into the "Dated results" table on the last page, never as a guess.
//
// Text in `backticks` is shown as code (Inline.tsx).

// A table's first column names its row (a row header), and every row has
// one cell per column.
export interface Table {
  kind: "table";
  columns: string[];
  rows: string[][];
}

export type Block =
  | { kind: "text"; paragraphs: string[] }
  | { kind: "list"; items: string[] }
  | Table;

// One part of a page, under a heading of its own: its id makes it linkable
// (/this-site/risks/#traceability).
export interface Part {
  id: string;
  heading: string;
  blocks: Block[];
}

export interface ProcessPage {
  slug: string;
  // The page's heading, on screen and in the tab's title. No full stop.
  title: string;
  // One sentence of what the page holds, in the lists that lead to it.
  summary: string;
  // The line under the title in the top bar's "Test strategy" panel (the
  // user, 2026-12-17, after terraquest.co.uk, whose menu names each page
  // and says in a few words what it holds): three to five words, no full
  // stop, each naming what its own page carries, so the five read as one
  // shape at a glance. Shorter than `summary`, which was written for a
  // list on a page and is too long for a menu row; pagesData.test.ts holds
  // these to 40 characters, so a sentence cannot creep back in.
  menuLine: string;
  // The search result's text: at most 160 characters (pagesData.test.ts).
  description: string;
  // The line under the title, as the hero's bio is: one short sentence that
  // says what the page holds (the user, 2026-12-15, of all five together:
  // shorter, of one shape, and each saying what its page is about). The
  // five run 57 to 78 characters, and pagesData.test.ts holds them to one
  // sentence of 90 at the most, so a longer one cannot creep back. What a
  // page's own parts already state belongs there and not here: the `main`
  // branch's protection, which the gates page's lead carried until that
  // day, now stands under "Pipeline security", and the end-to-end tests'
  // browsers, which the framework's lead named, are in its own table.
  intro: string;
  parts: Part[];
}

// The strategy itself: its name, which stands over the list of pages and
// after each page's own name in the tab's title, and when the pages were
// last read through against the repository (their `dateModified`).
//
// It had a hub page at /this-site/ from 2026-12-11 until 2026-12-13, when
// the user had the page removed: with it went its hero line ("Built in my
// own time" / "Tested on every push", which had opened the homepage's "This
// site" section since 2026-11-29), its opening paragraph (which began
// "Nothing ships unless every gate passes.") and its own search
// description. They are in git history; don't write them again without his
// word.
export const hub = {
  title: "How this site is tested",
  reviewed: "2026-12-13",
};

// The scoreboard went on 2026-12-13, hours after it arrived on the hub (four
// flat rings: statement coverage, the mutation score, the flaky hunt and
// Lighthouse accessibility, each against its CI floor): the user had it
// removed, since the "Dated results" table on the results page already
// carries those numbers and each fact lives in one place. Put measured
// numbers there, dated, and nowhere else.

export const processPages: ProcessPage[] = [
  {
    slug: "risks",
    title: "Risk analysis",
    menuLine: "Fifteen risks, ranked and traced",
    summary:
      "The approach, what is in and out of scope, fifteen product risks ranked by likelihood and impact, and the test that covers each one.",
    description:
      "The product risks of szymonrojek.com, ranked by likelihood and impact, what is in and out of scope, and the tests that cover each risk.",
    intro:
      "What could go wrong on this site, and the test that covers each risk.",
    parts: [
      {
        id: "approach",
        heading: "Approach",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "Analytical and risk-based: the fifteen risks below decide what is tested. Regression-averse: every push runs every check, and every reported bug gets a test that fails on the old code. Methodical where a checklist does the job: the test patterns that hide bugs are forbidden by lint rather than left to memory. Preventive: the first level is a type check before the code is merged, the last a check by hand on the live site.",
            ],
          },
        ],
      },
      {
        id: "scope",
        heading: "Scope",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "In scope: the homepage, the references page, these five pages, and everything a visitor's browser receives from them – the content, the layout from 360px to 2560px, the light and dark themes, the static copy that search engines read, the head and structured data, the content security policy, and the live site on its own domain.",
              "Out of scope, on purpose:",
            ],
          },
          {
            kind: "list",
            items: [
              "A backend, accounts and stored data. There are none: the site is static files, and its state lives in the address, `localStorage` and the OS colour scheme.",
              "Load and stress testing. GitHub Pages serves static files from a CDN; there is nothing of mine to load.",
              "Firefox on every push. Chromium and WebKit are the engines every push tests; Gecko runs only in a monthly workflow of its own, added in December 2026.",
              "Real devices. The phones and tablets in the suite are Playwright's emulation profiles – the right sizes, input and engines, not the hardware itself.",
              "A scheduled manual pass. Fixed bugs are checked by hand on my own devices before their issues close; nothing else is retested by hand on a calendar.",
              "Usability testing with other people. Nothing here has been tried on a visitor; the wording and the layout are my own judgement.",
              "Other sites' availability, beyond checking once a day that each link still answers.",
            ],
          },
        ],
      },
      // The fifteen risks as a matrix. The IDs are bare numbers and the
      // scale is a single letter, L, M or H, since 2026-12-13, at the
      // user's word: they read as a risk table's own numbers and ranking
      // rather than as words to read through ("R1" and "Medium" until
      // then). Keep both tables' IDs in step, and never spell a rank out
      // again (`pagesData.test.ts` fails on either).
      {
        id: "product-risks",
        heading: "Product risks",
        blocks: [
          {
            kind: "table",
            columns: ["ID", "Risk", "Likelihood", "Impact"],
            rows: [
              [
                "1",
                "The first screen loads wrong: name, title, headline or photo missing",
                "L",
                "H",
              ],
              [
                "2",
                "The references page or a strategy page is served empty, or its links lead nowhere",
                "L",
                "H",
              ],
              [
                "3",
                "Search engines and AI tools that don't run JavaScript see an empty page",
                "L",
                "H",
              ],
              [
                "4",
                "The contact address is missing, wrong, or cannot be copied",
                "L",
                "H",
              ],
              [
                "5",
                "The site claims something untrue: a skill, a result, a colleague's words",
                "M",
                "H",
              ],
              [
                "6",
                "The theme is wrong, flashes, or leaves text unreadable",
                "M",
                "M",
              ],
              [
                "7",
                "The layout breaks at some width, or in Safari or Firefox",
                "M",
                "M",
              ],
              [
                "8",
                "A screen reader or keyboard user cannot use the site",
                "M",
                "H",
              ],
              [
                "9",
                "A browser that refuses (blocked storage, an odd address, no script) breaks it",
                "M",
                "M",
              ],
              ["10", "A page breaks its own content security policy", "L", "M"],
              ["11", "A page becomes slow or moves as it loads", "M", "M"],
              [
                "12",
                "The live site is down between deploys: domain, certificate, hosting",
                "L",
                "H",
              ],
              ["13", "A link to my code or profile is dead", "M", "L"],
              [
                "14",
                "A runtime API call comes back, and with it a rate-limit error box",
                "L",
                "H",
              ],
              [
                "15",
                "The tests stop catching bugs, through a weakened assertion or a blind spot",
                "M",
                "H",
              ],
            ],
          },
        ],
      },
      {
        id: "traceability",
        heading: "Traceability",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "A `@smoke` test runs first in every check of the site, against the build before a deploy and against the live site after it.",
            ],
          },
          {
            kind: "table",
            columns: ["Risk", "Spec or check", "Key test", "@smoke"],
            rows: [
              [
                "1",
                "`e2e/header.spec.ts`",
                "shows name, title and page title; the photo is drawn on screen",
                "yes",
              ],
              [
                "2",
                "`e2e/references.spec.ts`, `e2e/this-site.spec.ts`",
                "all nine references open on their page; each strategy page is served whole, with a head of its own",
                "yes",
              ],
              [
                "3",
                "`e2e/prerender.spec.ts`, `e2e/seo.spec.ts`, `e2e/this-site.spec.ts`",
                "the HTML from the server holds the content, on every page; the head in British English",
                "yes",
              ],
              [
                "4",
                "`e2e/header.spec.ts`, Footer unit tests",
                "the footer's button really copies the address",
                "no",
              ],
              [
                "5",
                "`e2e/how-i-use-ai.spec.ts`, `e2e/references.spec.ts`, content unit tests",
                "says what I did myself, and nothing more; quotes word for word",
                "no",
              ],
              [
                "6",
                "`e2e/theme.spec.ts`, axe in both themes",
                "starts light, toggles and remembers the choice; never paints a light background",
                "yes",
              ],
              [
                "7",
                "`e2e/layout.spec.ts`, `e2e/fonts.spec.ts`, the Safari and Firefox workflows",
                "one content edge at every width; fonts swap in without moving the page",
                "on an iPhone in WebKit",
              ],
              [
                "8",
                "`e2e/accessibility.spec.ts`, `e2e/navigation.spec.ts`, `e2e/this-site.spec.ts`",
                "no serious axe violations; the page's outline; every new-tab link says so",
                "no",
              ],
              [
                "9",
                "`e2e/startup.spec.ts`",
                "works with storage blocked, as in a private window",
                "yes",
              ],
              [
                "10",
                "`e2e/security.spec.ts`, `e2e/this-site.spec.ts`",
                "nothing a page does breaks its own policy",
                "no",
              ],
              [
                "11",
                "Lighthouse CI (`lighthouserc.json`)",
                "performance ≥ 0.90, layout shift ≤ 0.1, largest paint ≤ 3 s (median of 3)",
                "no",
              ],
              [
                "12",
                "`smoke-live` job, Live workflow",
                "the `@smoke` tests against the live site",
                "yes",
              ],
              [
                "13",
                "`e2e/links.spec.ts` (Live workflow, daily)",
                "every external link leads to a page that answers",
                "no",
              ],
              [
                "14",
                "`e2e/fixtures.ts`",
                "any call to `api.github.com` fails the test that made it",
                "every test",
              ],
              [
                "15",
                "Seeded bugs, Stryker, the assertions and flaky-on-retry summaries",
                "see the last page, Test effectiveness",
                "no",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "levels",
    title: "Test levels",
    menuLine: "Six levels, static to acceptance",
    summary:
      "Six levels from static analysis to acceptance, the techniques behind the cases, and the ISO/IEC 25010 quality model.",
    description:
      "The test levels and techniques behind szymonrojek.com, and its quality characteristics under ISO/IEC 25010:2023.",
    intro: "Six levels, each catching what the level below it cannot.",
    parts: [
      {
        id: "test-levels",
        heading: "Levels",
        blocks: [
          {
            kind: "table",
            columns: ["Level", "Tools", "What it is for"],
            rows: [
              [
                "Static",
                "TypeScript (strict), ESLint, Prettier, `eslint-plugin-playwright`",
                "type errors, unsafe patterns, and the test patterns that hide bugs",
              ],
              [
                "Unit and component",
                "Vitest, Testing Library",
                "logic, state, the content files, each component in isolation; 90% coverage gate",
              ],
              [
                "Integration",
                "Vitest in Node",
                "every page rendered without a browser, as the build does it",
              ],
              [
                "End-to-end (system)",
                "Playwright, page objects",
                "the production build in desktop and mobile Chrome, and WebKit on Apple devices",
              ],
              [
                "Non-functional",
                "axe, Lighthouse CI, Playwright",
                "accessibility, performance and layout shift, security policy",
              ],
              [
                "Acceptance",
                "the live site, by hand",
                "each fixed bug checked by me on my own devices before its issue closes",
              ],
            ],
          },
        ],
      },
      {
        id: "techniques",
        heading: "Techniques",
        blocks: [
          {
            kind: "list",
            items: [
              "Equivalence partitioning and boundary values for widths: 360, 767, 768, 991, 992 and 1199px sit on the breakpoints.",
              "State transition testing for the top bar's three states and the theme's two.",
              "Decision tables for which theme wins: a saved choice, the OS, or neither.",
              "Error guessing for browsers that refuse: blocked storage, a broken address, no script.",
              "Accessibility-tree snapshots for the page's structure.",
            ],
          },
        ],
      },
      {
        id: "quality-characteristics",
        heading: "Quality characteristics (ISO/IEC 25010:2023)",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "The nine characteristics of the product quality model in its 2023 edition, which added Safety and renamed Usability and Portability to Interaction capability and Flexibility.",
            ],
          },
          {
            kind: "table",
            columns: ["Characteristic", "Tested?", "How, or why not"],
            rows: [
              [
                "Functional suitability",
                "Yes",
                "unit and end-to-end tests of every part of the site",
              ],
              [
                "Performance efficiency",
                "Yes",
                "Lighthouse budgets, layout shift as the fonts arrive, photo sizes per screen",
              ],
              [
                "Compatibility",
                "Partly",
                "Chrome and WebKit, desktop to phone, on every push; Firefox monthly (see Scope on the risks page)",
              ],
              [
                "Interaction capability",
                "Yes",
                "axe in both themes, keyboard paths, the outline snapshot, reduced motion, forced colours",
              ],
              [
                "Reliability",
                "Yes",
                "browsers that refuse, the static copy if the script never arrives, the live checks",
              ],
              [
                "Security",
                "Partly",
                "the content security policy, `npm audit` on shipped dependencies, no runtime requests; headers that need a server (HSTS, `frame-ancestors`) are accepted as missing on GitHub Pages",
              ],
              [
                "Maintainability",
                "Yes",
                "strict types, lint, page objects, the mutation score",
              ],
              ["Flexibility", "No", "one static host by design"],
              ["Safety", "No", "not applicable to a portfolio site"],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "framework",
    title: "Automation framework",
    menuLine: "Playwright, page objects, lint rules",
    summary:
      "Page objects, locators by role, a fixture that guards against API calls, the patterns lint forbids, the browsers and devices, flaky tests, and what the specs measure.",
    description:
      "The Playwright framework behind szymonrojek.com: page objects, locators by role, fixtures, the test patterns lint forbids, browsers and devices, flaky tests.",
    intro:
      "A Playwright framework I built here to learn how one works on a live product.",
    parts: [
      {
        id: "page-objects",
        heading: "Page objects",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "Tests reach the homepage through one page object, `HomePage`, made of one object per part of it: the top bar, the hero, How I test, How I use AI, Experience, Skills, the footer, the back-to-top button and the document's head. The references and these pages have one each of their own, holding the same top bar, footer and head, so a check on the header is written once and run on every page.",
              "A page object finds things and does things – open the menu, scroll in steps, read how full the back-to-top ring is – and never asserts: every `expect` stays in the spec.",
            ],
          },
        ],
      },
      {
        id: "locators",
        heading: "Locators",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "By role first, then by label, then by text, and a test id last. No CSS chains, no XPath and no `nth()`: a CSS selector is allowed only for a document node that has no role, such as a meta tag in the head. A locator by role also checks that each control has an accessible name.",
            ],
          },
        ],
      },
      {
        id: "fixtures",
        heading: "Fixtures",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "Every spec imports `test` from `e2e/fixtures.ts` instead of Playwright's own. It hands each test its page object, and an automatic fixture fails any test whose page calls the GitHub API: the site once loaded its projects from there, and a visitor on a shared office network could hit the rate limit and see an error.",
              "There is no backend, login or database, so there is no test data to prepare. A visit's state comes from the address, `localStorage` and the OS colour scheme, which a test sets before it opens the page.",
            ],
          },
        ],
      },
      {
        id: "forbidden-patterns",
        heading: "What lint forbids",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "`eslint-plugin-playwright` fails CI on each of these:",
            ],
          },
          {
            kind: "list",
            items: [
              "`test.skip`, `test.fixme` and `.only`",
              "`force: true` on an action, which clicks through whatever covers the element",
              "a fixed wait, `page.waitForTimeout`, where the test should wait for the thing itself",
              "an `expect` inside a condition, and a test with no assertion at all",
              "an assertion or an action that is not awaited",
              "`isVisible()` where a web-first `toBeVisible()` belongs",
            ],
          },
        ],
      },
      {
        id: "browsers-and-devices",
        heading: "Browsers and devices",
        blocks: [
          {
            kind: "table",
            columns: ["Project", "Browser and device", "When it runs"],
            rows: [
              ["desktop", "Chrome, 1280px", "every push"],
              ["mobile", "Chrome on an emulated Pixel 7", "every push"],
              ["firefox", "Firefox, 1280px", "once a month, and by hand"],
              [
                "safari-iphone",
                "WebKit on an iPhone 17, the `@smoke` tests",
                "every push, before the deploy",
              ],
              [
                "`safari-*` (five projects)",
                "WebKit: desktop Safari, an iPad Pro 11 upright and in landscape, an iPhone 17 and an iPhone SE",
                "every two months, and by hand",
              ],
            ],
          },
          {
            kind: "text",
            paragraphs: [
              "Tags pick where a test runs: `@desktop` and `@mobile` keep it to one project, and `@smoke` marks one test per core promise of the site.",
            ],
          },
        ],
      },
      {
        id: "flaky-tests",
        heading: "Flaky tests",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "In CI a failed test is retried once, with a trace recorded on that retry, and the run's summary names every test that passed only on its retry, so a flake is seen the day it happens rather than reported as a pass. The monthly Flaky workflow repeats the whole suite with no retries at all; `npm run test:e2e:flaky` does the same for one spec, five times, while I work on it.",
            ],
          },
        ],
      },
      {
        id: "what-the-tests-measure",
        heading: "What the tests measure",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "A bug here is rarely a failed request, so the specs assert on content, values and state rather than on visibility alone:",
            ],
          },
          {
            kind: "list",
            items: [
              "Colours and contrast, in both themes, as the browser reports them.",
              "Positions, sizes and the space between blocks, at each breakpoint from 360px.",
              "The HTML the server sends, before any script runs, on every page.",
              "State: what is open, pressed, current, copied or remembered.",
              "Claims word for word, where a fact about me or a colleague's words must stay true.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "pipeline",
    title: "Quality gates",
    menuLine: "Eight gates before each deploy",
    summary:
      "The entry and exit criteria, the eight gates every push passes before a deploy, the checks that run on a schedule, the pipeline's own security, and the way back.",
    description:
      "The CI pipeline of szymonrojek.com: entry and exit criteria, the gates every push passes before a deploy, and the checks that run against the live site.",
    intro: "What every push has to pass before the live site changes.",
    parts: [
      {
        id: "entry-and-exit-criteria",
        heading: "Entry and exit criteria",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "Entry: a change is tested as soon as it is pushed to `dev`, before any review.",
              "Exit: every gate below passes, or nothing deploys.",
              "After the deploy the `@smoke` tests run against the live site; they cannot stop a release.",
            ],
          },
        ],
      },
      {
        id: "gates",
        heading: "Gates",
        blocks: [
          {
            kind: "table",
            columns: ["Gate", "What runs", "It fails when"],
            rows: [
              [
                "Dependency audit",
                "`npm audit` on the dependencies shipped to visitors",
                "an advisory of high severity or worse",
              ],
              [
                "Lint and formatting",
                "ESLint and `prettier --check`",
                "any error, or a file not formatted",
              ],
              ["Type check", "TypeScript in strict mode", "any type error"],
              [
                "Unit tests",
                "Vitest with coverage",
                "a test fails, coverage drops under 90%, or a single file under its own floor",
              ],
              [
                "Build",
                "Vite, then every page rendered into its HTML in Node",
                "a page renders empty, or the template lacks what the render fills in",
              ],
              [
                "End-to-end",
                "Playwright and axe in desktop and mobile Chrome",
                "a test fails, or axe finds a serious or critical violation",
              ],
              [
                "Safari smoke",
                "the `@smoke` tests in WebKit on an iPhone 17",
                "a smoke test fails",
              ],
              [
                "Lighthouse",
                "three runs each on the homepage, the references page and the risks page, judged on the median",
                "performance under 0.90, accessibility, best practices or SEO under 0.95, layout shift over 0.1, or the largest paint over 3 s",
              ],
            ],
          },
          {
            kind: "text",
            paragraphs: [
              "Two lists in the run's summary inform without failing anything: every assertion line the push removed or rewrote, in the specs and the unit tests, so a test changed to pass is seen at review, and every test that passed only on its retry.",
            ],
          },
        ],
      },
      {
        id: "on-a-schedule",
        heading: "On a schedule",
        blocks: [
          {
            kind: "table",
            columns: ["Workflow", "When", "What it checks"],
            rows: [
              [
                "Live",
                "every morning, and by hand",
                "the `@smoke` tests against the live site, then every external link it carries",
              ],
              [
                "Safari",
                "every two months, and by hand",
                "the whole suite in WebKit on five Apple devices",
              ],
              [
                "Flaky",
                "once a month, and by hand",
                "the whole suite three times over, with no retries",
              ],
              [
                "Firefox",
                "once a month, and by hand",
                "the whole suite in Firefox, Gecko's engine, on a desktop",
              ],
              [
                "Mutation",
                "once a month, and by hand",
                "Stryker on the unit-tested code",
              ],
            ],
          },
        ],
      },
      {
        id: "pipeline-security",
        heading: "Pipeline security",
        blocks: [
          {
            kind: "list",
            items: [
              "The `main` branch is production: it is protected, takes changes only through a pull request that I merge, and has no bypass, not even for an admin account.",
              "Every workflow's token can only read the repository; the deploy job alone may publish to GitHub Pages.",
              "Every action the workflows use is GitHub's own, pinned to the exact commit of a reviewed release, and the checkouts keep no credentials, so the steps that run other people's code cannot push.",
              "Dependabot proposes updates once a month, each held back until it has been out for seven days.",
              "The site is published only by the deploy job, from the build its own run tested: there is no branch to push to and no manual deploy.",
            ],
          },
        ],
      },
      {
        id: "rollback",
        heading: "Rolling back",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "A bad release turns the live smoke run red, and GitHub emails. The way back is the last green run on `main`: re-running its deploy job publishes the build that run tested, byte for byte, since the tested files are kept with the run for 90 days. The fix then comes through the full pipeline like any other change.",
            ],
          },
        ],
      },
    ],
  },
  {
    slug: "results",
    title: "Test effectiveness",
    menuLine: "Mutation score and dated results",
    summary:
      "How I check that the tests can fail, the dated results so far, how a defect is handled, and how the AI agents that help are kept in check.",
    description:
      "How the tests of szymonrojek.com are themselves tested: seeded bugs, mutation testing, flaky runs, the defect process and controls on AI coding agents.",
    intro: "How I know these tests can fail, and the dated results so far.",
    parts: [
      {
        id: "seeded-bugs",
        heading: "Seeded bugs",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "Every new or fixed test is first run against a deliberately broken copy of the site and must fail. A test that has never failed may not be able to.",
              "After every redesign, and otherwise a couple of times a year, an audit plants realistic bugs one at a time in a separate copy of the site and counts what the suite misses: a redesign moves the site under the tests, which is when a test passes for the wrong reason. Which ones got through, and how, stays out of this public repository.",
            ],
          },
        ],
      },
      {
        id: "mutation-testing",
        heading: "Mutation testing",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "Stryker changes the unit-tested code in small ways, one at a time, and checks that some test fails for each change: coverage says a line ran, the score says a test noticed when it changed. It runs once a month, and the run fails under a 73% score, five points below the last full run.",
            ],
          },
        ],
      },
      {
        id: "dated-results",
        heading: "Dated results",
        blocks: [
          {
            kind: "table",
            columns: ["Date", "Measure", "Result"],
            rows: [
              [
                "2026-10-25",
                "Seeded bugs caught by the end-to-end suite",
                "9 of 11, then 11 of 11 after the fixes",
              ],
              [
                "2026-11-08",
                "Flaky tests: whole suite three times, no retries",
                "567 runs, 0 failures",
              ],
              [
                "2026-11-15",
                "Mutation score (Stryker, all unit-tested code)",
                "78.55%, the run the floor was set from",
              ],
              [
                "2026-12-02",
                "Seeded bugs caught by the end-to-end suite",
                "14 of 16, then the two misses caught after the fixes",
              ],
              [
                "2026-12-08",
                "Flaky tests: whole suite three times, no retries",
                "831 runs, 0 failures",
              ],
              [
                "2026-12-11",
                "New or fixed tests shown failing against an injected bug",
                "5 of 5",
              ],
            ],
          },
        ],
      },
      {
        id: "defects",
        heading: "Defects",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "A bug is reported as a GitHub issue with the `bug` label. The fix starts with a test that fails on the old code, is made on `dev`, and links the issue without closing it.",
              "After the merge the issue carries `to verify` until I have checked the live site on my own devices. Only then is it closed, with one comment naming the cause, the fix and what the tests proved.",
            ],
          },
        ],
      },
      {
        id: "ai-agents",
        heading: "Controls on AI agents",
        blocks: [
          {
            kind: "text",
            paragraphs: [
              "AI coding agents (Claude Code) write code and tests here, under my direction and review. The risks are the ones the ISTQB generative AI syllabus (CT-GenAI) names: output that looks right and isn't, tests changed until they pass, confident reports of work not done, and actions taken without a person deciding.",
            ],
          },
          {
            kind: "table",
            columns: ["Risk", "Control"],
            rows: [
              [
                "A test weakened to make it pass",
                "The rules forbid it, and the run's summary lists every assertion a change removed or rewrote, for review",
              ],
              [
                "A test that cannot fail",
                "Every new or fixed test is shown failing against an injected bug before it counts",
              ],
              [
                "Patterns that hide bugs",
                "`eslint-plugin-playwright` fails CI on skips, fixed waits, forced clicks and conditional assertions",
              ],
              [
                "A blind spot no one notices",
                "The audit seeds bugs and counts what the suite misses; Stryker mutates the unit-tested code",
              ],
              [
                "Shipping without a person deciding",
                "`main` is protected with no bypass; the agent may not push without asking, or merge at all",
              ],
              [
                "A second opinion anchored on the first",
                "A read-only reviewer agent reads new specs on its own and cannot edit them",
              ],
            ],
          },
        ],
      },
    ],
  },
];
