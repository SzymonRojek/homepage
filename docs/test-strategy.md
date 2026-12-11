# Test strategy

How https://szymonrojek.com/ is tested, and why this way. It follows the shape of an ISO/IEC/IEEE 29119-3 test strategy, kept to what a one-page site needs. Last reviewed 2026-12-11.

## Scope

**In scope:** the single page and everything a visitor's browser receives from it: the content, the layout from 360px to 2560px, the light and dark themes, the case study, the static copy that search engines read, the head and structured data, the content security policy, and the live site on its own domain.

**Out of scope, on purpose:**

- A backend, accounts and stored data. There are none: the page is static files, and its state lives in the address, `localStorage` and the OS colour scheme.
- Load and stress testing. GitHub Pages serves static files from a CDN; there is nothing of mine to load.
- Firefox. The suite runs in Chromium and WebKit; Gecko, the third engine, is not run yet, and adding it is an open item.
- Other sites' availability, beyond checking once a day that each link still answers.

## Approach

The strategy is mainly **analytical and risk-based**: tests are aimed at what can really go wrong on a static page that is judged in seconds, ranked by how likely it is and what it would cost. It is **regression-averse** (every push runs everything, and every reported bug gets a test that fails on the old code), **methodical** where a checklist does the job (the forbidden test patterns are enforced by lint, not by memory), and **consultative** on the calls that are mine to make, such as which browsers count and what a recruiter must see first.

Testing starts before code is merged and does not stop at the deploy: static analysis and unit tests at the commit, end-to-end and budgets before the merge, and smoke tests against the live site after each deploy and every morning.

## Product risks

| ID  | Risk                                                                          | Likelihood | Impact |
| --- | ----------------------------------------------------------------------------- | ---------- | ------ |
| R1  | The first screen loads wrong: name, title, headline or photo missing          | Low        | High   |
| R2  | The case study, the main evidence of my work, does not open or read           | Low        | High   |
| R3  | Search engines and AI tools that don't run JavaScript see an empty page       | Low        | High   |
| R4  | A recruiter cannot reach me: the address is missing, wrong or uncopyable      | Low        | High   |
| R5  | The page claims something untrue: a skill, a result, a colleague's words      | Medium     | High   |
| R6  | The theme is wrong, flashes, or leaves text unreadable                        | Medium     | Medium |
| R7  | The layout breaks at some width or in Safari                                  | Medium     | Medium |
| R8  | A screen reader or keyboard user cannot use the page                          | Medium     | High   |
| R9  | A browser that refuses (blocked storage, an odd address, no script) breaks it | Medium     | Medium |
| R10 | The page breaks its own content security policy                               | Low        | Medium |
| R11 | The page becomes slow or moves as it loads                                    | Medium     | Medium |
| R12 | The live site is down between deploys: domain, certificate, hosting           | Low        | High   |
| R13 | A link to my code or profile is dead                                          | Medium     | Low    |
| R14 | A runtime API call comes back, and with it a rate-limit error box             | Low        | High   |
| R15 | The tests stop catching bugs, through a weakened assertion or a blind spot    | Medium     | High   |

## Traceability

Each risk to the tests that cover it. A `@smoke` test runs first in every check of the page, against the build before a deploy and against the live site after it; the counts come from `npm run test:count`.

| Risk | Spec or check                                                                 | Key test                                                                        | `@smoke`               |
| ---- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------- |
| R1   | `e2e/header.spec.ts`                                                          | shows name, title and page title; the photo is drawn on screen                  | yes                    |
| R2   | `e2e/projects.spec.ts`                                                        | opens the case study and closes it; a CV link opens one side                    | yes                    |
| R3   | `e2e/prerender.spec.ts`, `e2e/seo.spec.ts`                                    | the HTML from the server holds the content; the head in British English         | yes                    |
| R4   | `e2e/header.spec.ts`, Footer unit tests                                       | the footer's button really copies the address                                   | no                     |
| R5   | `e2e/how-i-use-ai.spec.ts`, `e2e/recommendations.spec.ts`, content unit tests | says what I did myself, and nothing more; quotes word for word                  | no                     |
| R6   | `e2e/theme.spec.ts`, axe in both themes                                       | starts light, toggles and remembers the choice; never paints a light background | yes                    |
| R7   | `e2e/layout.spec.ts`, `e2e/fonts.spec.ts`, Safari projects                    | one content edge at every width; fonts swap in without moving the page          | on an iPhone in WebKit |
| R8   | `e2e/accessibility.spec.ts`, `e2e/navigation.spec.ts`                         | no serious axe violations; the page's outline; every new-tab link says so       | no                     |
| R9   | `e2e/startup.spec.ts`                                                         | works with storage blocked, as in a private window                              | yes                    |
| R10  | `e2e/security.spec.ts`                                                        | nothing the page does breaks its own policy                                     | no                     |
| R11  | Lighthouse CI (`lighthouserc.json`)                                           | performance ≥ 0.85, layout shift ≤ 0.1, largest paint ≤ 4 s (median of 3)       | no                     |
| R12  | `smoke-live` job, Live workflow                                               | the `@smoke` tests against the live site                                        | yes                    |
| R13  | `e2e/links.spec.ts` (Live workflow, daily)                                    | every external link leads to a page that answers                                | no                     |
| R14  | `e2e/fixtures.ts`                                                             | any call to `api.github.com` fails the test that made it                        | every test             |
| R15  | Seeded bugs, Stryker, the assertions summary                                  | see "Checking the tests" below                                                  | no                     |

## Test levels and techniques

| Level               | Tools                                                             | What it is for                                                                  |
| ------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Static              | TypeScript (strict), ESLint, Prettier, `eslint-plugin-playwright` | type errors, unsafe patterns, and the test patterns that hide bugs              |
| Unit and component  | Vitest, Testing Library                                           | logic, state, the content files, each component in isolation; 90% coverage gate |
| Integration         | Vitest in Node                                                    | the page rendered without a browser, as the build does it                       |
| End-to-end (system) | Playwright, page objects                                          | the production build in desktop and mobile Chrome, and WebKit on Apple devices  |
| Non-functional      | axe, Lighthouse CI, Playwright                                    | accessibility, performance and layout shift, security policy                    |
| Acceptance          | the live site, by hand                                            | each fixed bug checked by me on my own devices before its issue closes          |

Techniques: equivalence partitioning and boundary values for widths (360, 767, 768, 991, 992 and 1199px sit on the breakpoints), state transition testing for the top bar's three states and the theme's two, decision tables for which theme wins (saved choice, OS, none), error guessing for browsers that refuse, and accessibility-tree snapshots for structure. Every new or fixed test is first run against a deliberately broken copy of the page and must fail.

## Quality characteristics (ISO/IEC 25010:2023)

The nine characteristics of the product quality model in its 2023 edition, which added Safety and renamed Usability and Portability to Interaction capability and Flexibility.

| Characteristic         | Tested? | How, or why not                                                                                                                                                                     |
| ---------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Functional suitability | Yes     | unit and end-to-end tests of every part of the page                                                                                                                                 |
| Performance efficiency | Yes     | Lighthouse budgets, layout shift as the fonts arrive, photo sizes per screen                                                                                                        |
| Compatibility          | Partly  | Chrome and WebKit, desktop to phone; Firefox not yet (see Scope)                                                                                                                    |
| Interaction capability | Yes     | axe in both themes, keyboard paths, the outline snapshot, reduced motion, forced colours                                                                                            |
| Reliability            | Yes     | browsers that refuse, the static copy if the script never arrives, the live checks                                                                                                  |
| Security               | Partly  | the content security policy, `npm audit` on shipped dependencies, no runtime requests; headers that need a server (HSTS, `frame-ancestors`) are accepted as missing on GitHub Pages |
| Maintainability        | Yes     | strict types, lint, page objects, the mutation score                                                                                                                                |
| Flexibility            | No      | one static host by design                                                                                                                                                           |
| Safety                 | No      | not applicable to a portfolio page                                                                                                                                                  |

## Entry and exit criteria

**Entry:** a change is tested once it is pushed to `dev`. Nothing reaches `main` except through a pull request that I merge.

**Exit, the deploy gate** (every one must pass, or nothing deploys): `npm audit` on shipped dependencies, lint, formatting, type check, unit tests over the coverage gate, the production build, the end-to-end suite with axe in desktop and mobile Chrome, the smoke tests on an iPhone in WebKit, and the Lighthouse budgets.

**After the deploy:** the smoke tests against the live site. They cannot stop a release, so a failure turns the run red and I am emailed.

## Environments

| Environment          | Where                                             | When                                 |
| -------------------- | ------------------------------------------------- | ------------------------------------ |
| Local                | `vite preview` on :4173, Google Chrome            | while working, one spec at a time    |
| CI                   | GitHub Actions, Ubuntu (Chromium), macOS (WebKit) | every push to `dev` or `main`        |
| Safari, five devices | GitHub Actions, macOS                             | every two months, and by hand        |
| Live                 | https://szymonrojek.com/                          | after each deploy, and every morning |

## Defects

A bug is reported as a GitHub issue with the `bug` label. The fix starts with a test that fails on the old code, is made on `dev`, and links the issue without closing it. After the merge the issue carries `to verify` until I have checked the live site on my own devices; only then is it closed, with one comment naming the cause, the fix and what the tests proved.

## AI agents: how they are used and controlled

AI coding agents (Claude Code) write code and tests here, under my direction and review. The risks are the ones the ISTQB generative AI syllabus (CT-GenAI) names: output that looks right and isn't, tests changed until they pass, confident reports of work not done, and actions taken without a person deciding. Each has a control:

| Risk                                   | Control                                                                                             |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| A test weakened to make it pass        | The rules forbid it; CI's summary lists every assertion a change removed or rewrote, for review     |
| A test that cannot fail                | Every new or fixed test is shown failing against an injected bug before it counts                   |
| Patterns that hide bugs                | `eslint-plugin-playwright` fails CI on skips, fixed waits, forced clicks and conditional assertions |
| A blind spot no one notices            | A periodic audit seeds bugs and counts what the suite misses; Stryker mutates the unit-tested code  |
| Shipping without a person deciding     | `main` is protected with no bypass; the agent may not push without asking or merge at all           |
| A second opinion anchored on the first | A read-only reviewer agent reads new specs on its own and cannot edit them                          |

The audit runs again after every redesign, not only on a calendar: a redesign moves the page under the tests, which is when a test passes for the wrong reason.

## Checking the tests

Dated results, so the claims above have numbers behind them. Seeded bugs are planted one at a time in a separate copy of the page; which ones got through, and how, stays out of this public repository.

| Date       | Measure                                                  | Result                                               |
| ---------- | -------------------------------------------------------- | ---------------------------------------------------- |
| 2026-10-25 | Seeded bugs caught by the end-to-end suite               | 9 of 11, then 11 of 11 after the fixes               |
| 2026-11-08 | Flaky tests: whole suite three times, no retries         | 567 runs, 0 failures                                 |
| 2026-11-15 | Mutation score (Stryker, all unit-tested code)           | 78.55%; CI now fails a run below 73%                 |
| 2026-12-02 | Seeded bugs caught by the end-to-end suite               | 14 of 16, then the two misses caught after the fixes |
| 2026-12-08 | Flaky tests: whole suite three times, no retries         | 831 runs, 0 failures                                 |
| 2026-12-11 | New or fixed tests shown failing against an injected bug | 5 of 5                                               |

## Not automated

- Whether the page lands with the people it is for. Not done yet: a five-second test with two or three recruiters ("what does this person do, how would you contact them, what stood out?"), its findings to be recorded here.
- A scheduled manual pass. There is none; fixed bugs are checked by hand on my own devices, as under "Defects".
