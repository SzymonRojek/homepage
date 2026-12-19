# Szymon Rojek: Test Engineer

**Live site: [szymonrojek.com](https://szymonrojek.com/)** · [LinkedIn](https://www.linkedin.com/in/szymon--rojek/)

[![CI](https://github.com/SzymonRojek/homepage/actions/workflows/ci.yml/badge.svg)](https://github.com/SzymonRojek/homepage/actions/workflows/ci.yml)

## Why this site exists (30-second summary)

- **Who:** Test Engineer with four years' experience testing financial and shareholder data migrations at Equiniti. Data migration and ETL testing, SQL reconciliation, REST API testing, growing into test automation with Playwright and TypeScript.
- **Open to:** Data QA and Test Automation roles, and to relocation. Based in Hove, UK, with full right to work in the UK.
- **What the site proves:** a CV can say "Playwright" and "CI/CD", but this repository shows it. The site is a small production system that ships only when unit, end-to-end, accessibility, performance and security checks all pass, and every decision behind it is written up below.

| At a glance       |                                                                                                                                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Automated tests   | 467 unit and component tests, 188 end-to-end tests run 291 times in Chrome (desktop and mobile) on every push, and 608 times in Safari (desktop, iPad, iPhone) every two months, with the smoke tests on an iPhone on every push |
| Coverage          | about 98%, with a 90% gate on the whole project and a floor every file must clear                                                                                                                                                |
| Lighthouse        | accessibility, best practices and SEO score 100, and CI fails below 95; performance is held by a budget on every push                                                                                                            |
| Accessibility     | 0 serious or critical axe violations, in the light and the dark theme                                                                                                                                                            |
| Runtime API calls | 0, so nothing can fail for a visitor                                                                                                                                                                                             |
| Deploys           | only from `main`, only after every check passes, only through a PR I merge                                                                                                                                                       |

## Links for job applications

Each CV points at the part of the site that matters for the role it answers, or send [szymonrojek.com](https://szymonrojek.com/) for the whole page. **The addresses changed on 13 December 2026**: the references took a page of their own, and the site's case study came off the site for now, so the two links that opened it at the tester's or the developer's side have no target and the test strategy's pages answer for the testing instead. An address that still carries one of them opens the homepage, at the top.

| Applying for        | Link                                         |
| ------------------- | -------------------------------------------- |
| Test automation, QA | https://szymonrojek.com/this-site/risks/     |
| The whole strategy  | https://szymonrojek.com/this-site/framework/ |
| What colleagues say | https://szymonrojek.com/references/          |

## How it's tested

The test strategy is part of the site, as five pages in the order the work happens, reached through the top bar's "Test strategy" item, which carries a quiet "This site" caption over them (a hub page stood at `/this-site/` from 11 to 13 December 2026; that address now sends a visitor to the first page).

| Page                                                                 | What it holds                                                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [Risk analysis](https://szymonrojek.com/this-site/risks/)            | the approach, the scope, fifteen product risks, and the tests that cover each one                                  |
| [Test levels](https://szymonrojek.com/this-site/levels/)             | test levels and techniques, ISO/IEC 25010:2023                                                                     |
| [Automation framework](https://szymonrojek.com/this-site/framework/) | page objects, locators, fixtures, what lint forbids, browsers and devices, flaky tests, and what the specs measure |
| [Quality gates](https://szymonrojek.com/this-site/pipeline/)         | entry and exit criteria, the gates every push passes, the scheduled workflows, pipeline security, and the way back |
| [Test effectiveness](https://szymonrojek.com/this-site/results/)     | seeded bugs, mutation testing, dated results, defects, and the controls on AI coding agents                        |

Each is a page of its own, prerendered into its own HTML file, with its own title, description, canonical address and structured data; its text lives in [`src/features/ThisSite/pagesData.ts`](src/features/ThisSite/pagesData.ts).

**Testing.** Vitest and Testing Library cover logic and components: theme state and persistence, the OS theme listener, the first-paint theme colours, the top bar menu, project cards, case studies and the links that open them, and the scroll position after a reload. Playwright runs against the production build in desktop and mobile Chrome, and, every two months or by hand, again in Safari's engine (WebKit) on a desktop, an iPad held both ways and two iPhones (its smoke tests on an iPhone on every push, and the deploy waits for them), and once a month in Firefox (Gecko) on a desktop, and also checks that the hero photo is actually drawn on screen (its pixels, not only its box), that the top bar, the hero and the sections line up at several screen widths, that the headline only shrinks as the window narrows, that the photograph the page opens on fills the hero's band with the words in white over it and the swell at its foot, that those words are set in from the page's own column and stand halfway between the header and that swell, that the photograph between “How I test” and “How I use AI” keeps its whole width at every screen size, in its own colours, so nothing crops the man at the desk out of it, that the photograph the references page opens on fills the band edge to edge with the heading in white over it, and that the header's own words turn white while the bar stands bare on that picture and back to the heading ink the moment it fills, that that the top bar stands at the very top of the page and the page scrolls past it, answering the scroll in nothing at all, that the footer's last row keeps the GitHub and LinkedIn icons and the theme button level with the scroll-up button in its corner at every width, with the copyright between them and centred under them on a phone, that a reload goes back to the same place without flashing the top bar (also when the browser skips `pagehide`, as an iPhone can), that every section changes its background with the theme, that each wave between two blocks takes both their colours in either theme, and that the CI gates on the project card animate only once in view, each gate's time appearing only as it passes. They also check that the dot down the margin beside How I test's four stages follows the scroll while they stand in a column, and that the row of four draws no line; that the hero's line, the label over Experience and the line over each test-strategy page decode into their words once, while the words stay in the page; that the test strategy's opening band lays its table grid on through its wave and sets its words in from the page's column, as the hero's are, with none of that indent on a phone; that a reference card opening takes its whole row while the two beside it drop into a row of their own, so no row is left part empty, that the browser carries every card to its new place, that a click off the cards folds the open one back, and that under the pointer a card's words grow a little while a line fades in under its button; that the theme opens as a circle from its button; that a copied address is confirmed by a bar that rises over the button; and that the footer heading's last words are typed as the footer comes into view, again each time it does, and done within five seconds. Tests are grouped by page section and reach the page through page objects, one per part of it, which a fixture hands to every test; they use named steps for longer scenarios, and are tagged `@desktop` or `@mobile` when they apply to one viewport only. Role-based locators also check that every control has an accessible name. Other end-to-end tests read the page with JavaScript turned off and check what search engines and link previews get: the structured data, the share image, the sitemap and the case study in the HTML. Three more start the page in a browser that isn't friendly, since that is what a visitor's machine can be: with storage blocked, as in a private window, with an address that can't be decoded, and with the script blocked altogether, where the page has to stay readable rather than go blank. Unit tests also check that every quoted recommendation, its pull-quote and the phrase marked in it are word for word from the original, and end-to-end tests open the references from the keyboard and scan them for accessibility with all nine shown, closed and then with one open, which is as many as can be open at a time. Every test fails if the page calls the GitHub API. Stryker mutation testing (`npm run test:mutation`, or the manual GitHub workflow) checks that the unit tests actually catch bugs, and [`docs/e2e-workflow.md`](docs/e2e-workflow.md) covers how the end-to-end suite is run and audited for the same thing. Style-only files are left out, as they are from coverage. After targeted tests, every mutant in the files that had gaps was caught (102 killed, 8 timed out).

**Performance.** Lighthouse runs three times on every push. CI fails if the median performance score drops below 0.90, layout shift goes above 0.1 or the largest paint is slower than 3 s: judging the median of three runs keeps a slow shared runner from tripping it, and a budget a static page could never miss would protect nothing. Self-hosting the font and resizing the photo took the mobile performance score from 0.84 to 0.96, with layout shift at 0.001 (PageSpeed, 2026-10-18). The photo went from 117 KB to 50 KB, and the JavaScript is about 133 KB gzipped. The build also writes the whole page into the HTML (`scripts/prerender.ts`), so it can be read without JavaScript, and in the light theme React takes it over as it is, so the photo isn't drawn twice.

**Accessibility.** axe scans the page in the light and the dark theme with the case study expanded, and any serious or critical violation fails the build, including Label in Name (WCAG 2.5.3), the rule that a control's accessible name must contain the words printed on it; axe leaves it off by default, and Lighthouse asserts it too. Lighthouse accessibility must stay at 95 or above (it is 100 today). The page uses semantic headings and landmarks (each section a numbered h2), labelled lists, a theme button with `aria-pressed`, a phone menu that is hidden from the keyboard and screen readers while closed, and decorative icons hidden from screen readers. Project buttons say which project they are for ("Case study: This website"), and every animation stops with reduced motion. In forced-colours mode, such as Windows high contrast, the menu button's lines take a system colour, since the palette there overrides an author's and would otherwise leave the button looking empty.

**Security.** There are no runtime API calls, and one secret: a least-privilege token with which the pipeline uploads the tested build to Cloudflare Pages, given to the one step that uploads, in a job where no package's install script runs. The built page carries its own content security policy, written in by the prerender with a hash for every inline script; scripts are allowed by hash alone, with no `unsafe-inline` and no `unsafe-eval`, and an end-to-end test fails on any refusal the browser reports. A meta tag can't carry HSTS or `frame-ancestors`, and `nosniff` has no meta either, so Cloudflare sends those three as headers (`public/_headers`), and the deploy asks the upload for each of them; `Referrer-Policy` travels as a meta. `npm audit` fails CI on high-severity advisories in the dependencies shipped to visitors, and Dependabot proposes npm and GitHub Actions updates every month, targeted at `dev`. External links use `rel="noreferrer"`. Nothing the browser is asked for is taken on trust: the reads of storage and of the address happen behind a guard, because they run before React draws anything, and an error boundary keeps my email address and links on screen if a render throws. Development-only tools such as Lighthouse CI still carry some advisories. They never reach the browser, which is why the audit gate covers only shipped dependencies.

## Tech stack

| Area      | Tools                                                                 |
| --------- | --------------------------------------------------------------------- |
| Front-end | React 19, TypeScript (strict), Vite                                   |
| State     | Redux Toolkit (theme)                                                 |
| Styling   | styled-components with light and dark themes, self-hosted Poppins     |
| Testing   | Vitest, Testing Library, Playwright, axe-core, Lighthouse CI, Stryker |
| Quality   | ESLint, Prettier, GitHub Actions, npm audit, Dependabot               |
| Hosting   | Cloudflare Pages, deployed automatically from `main`                  |

## Case study: this website, a live site with its own test framework

### Problem

A portfolio for test automation roles has to show the testing working, not only describe it. I built this site to learn test automation hands-on: how a Playwright framework and a CI pipeline work on a live product.

### Constraints

- Static hosting on Cloudflare Pages at my own domain, with no server.
- One maintainer with limited time, so automation has to catch regressions.
- WCAG AA colour contrast in both the light and the dark theme.

### Architecture

What a visitor's browser loads. All content is static, so there is nothing to time out or rate-limit:

```mermaid
flowchart LR
  data["Content in TypeScript data files<br/>(profile, experience, skills, projects)"]
  react["React 19 components<br/>styled-components light/dark themes"]
  build["Vite production build<br/>self-hosted font, right-sized photo"]
  prerender["Every page prerendered<br/>into its own HTML"]
  pages["Static files on Cloudflare Pages"]
  browser["Visitor's browser<br/>no API calls"]
  data --> react --> build --> prerender --> pages --> browser
```

How every change reaches production:

```mermaid
flowchart LR
  commit["Push to dev"] --> audit["npm audit<br/>(shipped deps)"]
  audit --> lint["ESLint + Prettier<br/>+ TypeScript"]
  lint --> unit["Vitest<br/>90% coverage gate"]
  unit --> build["Production build"]
  build --> e2e["Playwright + axe<br/>desktop and mobile"]
  e2e --> lh["Lighthouse budgets<br/>median of 3 runs"]
  lh --> pr["PR dev → main<br/>merged by me"]
  pr --> deploy["Deploy to<br/>Cloudflare Pages"]
  deploy --> live["Smoke tests<br/>against the live site"]
```

### Key decisions and trade-offs

| Decision                                                                                                                                                       | Why                                                                                                                                                                                                                                                                                           | Trade-off                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Two colours: Plum Noir as the base and Wasabi as the one accent, for every link, button, tick and highlight, over a photograph of the desk the work is done at | A calm, memorable first impression for HR, instead of gradients and glows; Wasabi is the green of a passing test, and with one accent it is the only thing on the page that asks to be looked at                                                                                              |
| One shared content column for the bar, hero and sections                                                                                                       | The edges line up at every screen width, and wider screens get wider margins                                                                                                                                                                                                                  | Full-width bands need an inner wrapper. An e2e test measures the edges at four widths                                                                                                                                                                                              |
| A header that stays at the very top of the page                                                                                                                | It is part of the page, not a layer over it: it has no background of its own, scrolling does not move it or bring it back, and nothing arrives over what you are reading. It slid away from the first scroll down and returned on a filled strip until December 2026, which read as an effect | The links are out of reach below the first screen, so the scroll-up button at the end of the footer is the way up. An e2e test measures the strip against the page's own scroll, step for step                                                                                     |
| Every section on its own background, the seams measured                                                                                                        | White next to cream (1.09:1) ran the sections together in an earlier design, so each pair of neighbours now differs by at least 1.13:1, by hue too where a pale Wasabi band meets the page, with the footer the one dark block                                                                |
| A photograph of my own two screens, full width, between “How I test” and “How I use AI”                                                                        | The section above it says how I test; the picture shows the same work, in its own colours rather than tinted into the palette                                                                                                                                                                 | Two cuts of one frame, swapped by `<picture>`, and the strip's height follows the window's width, so the frame is only ever cropped from the bottom; 86 KB and 65 KB, fetched only when the strip is reached. An e2e test measures the share of the frame on screen at five widths |
| Static project data instead of the GitHub API                                                                                                                  | Rate limits on shared networks could show recruiters an error                                                                                                                                                                                                                                 | Descriptions are updated by hand. An e2e fixture fails if the page ever calls the GitHub API again                                                                                                                                                                                 |
| Test pyramid: Vitest, then Playwright, then axe                                                                                                                | Fast feedback on logic, real confidence in what visitors see                                                                                                                                                                                                                                  | E2E takes a few minutes, so it covers only user-visible behaviour                                                                                                                                                                                                                  |
| 90% coverage gate that leaves out styles                                                                                                                       | Coverage should measure logic, not CSS                                                                                                                                                                                                                                                        | Styles are checked by the e2e and axe tests instead                                                                                                                                                                                                                                |
| Paint the theme before JavaScript loads                                                                                                                        | Reloading in dark mode briefly flashed a light page                                                                                                                                                                                                                                           | The background colours live in two places. A unit test keeps them in sync                                                                                                                                                                                                          |
| Prerender the page into the HTML at build time                                                                                                                 | Search engines and AI tools that don't run JavaScript saw an empty page                                                                                                                                                                                                                       | Components must render without a browser. A unit test renders the page in Node and fails if one reaches for it                                                                                                                                                                     |
| Self-hosted fonts and a right-sized photo                                                                                                                      | Google Fonts blocked rendering, and the photo was three times larger than displayed                                                                                                                                                                                                           | Font updates are manual: six Poppins woff2 files (three weights, two alphabets) live in `public/fonts`, and the two of the first screen are preloaded in the HTML                                                                                                                  |
| Lighthouse judged on the median of three runs                                                                                                                  | The default (best run) could let a budget pass by luck                                                                                                                                                                                                                                        | Slower CI, and a stricter budget                                                                                                                                                                                                                                                   |
| Page objects, with every assertion kept in the tests                                                                                                           | A locator that changes is fixed in one place, and a reader sees every check in the test itself                                                                                                                                                                                                |
| Every new test proven against an injected bug                                                                                                                  | A test that has never failed may not be able to                                                                                                                                                                                                                                               |
| Smoke tests on the live site after each deploy                                                                                                                 | Only the live site shows that the domain, the certificate and the hosting work; it runs after the deploy, so it reports a problem rather than prevents it                                                                                                                                     |
| Protected `main`, dev-first workflow, PRs I merge myself                                                                                                       | Every push to `main` deploys. The rule also stops an AI coding assistant shipping on its own                                                                                                                                                                                                  | Even a one-line fix needs a PR and a green pipeline                                                                                                                                                                                                                                |

### Outcomes

- The case study renders instantly and can't fail for a visitor: the section no longer depends on GitHub's API.
- Search engines and AI tools that don't run JavaScript read the whole page, the case study included.
- No light flash on reload in dark mode, proven by a test that records the background colour on every frame.
- Lighthouse accessibility, best practices and SEO all score 100; performance is held by a CI budget.
- Every deploy has passed the full pipeline, because `main` accepts nothing else, and the live site is checked again once it is out.

## For developers

### Getting started

Requires Node 22.18+ (the build runs a TypeScript script directly); CI uses Node 24.

```bash
npm install
npm run dev          # http://localhost:3000/
```

| Script                    | What it does                                                                  |
| ------------------------- | ----------------------------------------------------------------------------- |
| `npm run dev`             | Start the dev server                                                          |
| `npm run build`           | Build the site into `dist/` and prerender each page into its own HTML         |
| `npm run preview`         | Serve the production build locally                                            |
| `npm test`                | Unit and component tests in watch mode                                        |
| `npm run test:coverage`   | Single test run with a coverage report and thresholds                         |
| `npm run test:e2e`        | Playwright end-to-end tests (builds and serves the site)                      |
| `npm run test:e2e:agent`  | One spec or the whole suite, summarised in a few lines                        |
| `npm run test:e2e:smoke`  | The `@smoke` tests alone, as a quick check                                    |
| `npm run test:e2e:live`   | The `@smoke` tests against the live site, as CI runs them after each deploy   |
| `npm run test:e2e:links`  | Every external link on the live site fetched, as the daily Live workflow does |
| `npm run test:e2e:flaky`  | One spec five times over, to catch a flake                                    |
| `npm run test:e2e:report` | Open the last run's HTML report in a browser                                  |
| `npm run test:e2e:serve`  | Build once and serve on :4173, so repeated runs don't rebuild                 |
| `npm run test:mutation`   | Stryker mutation testing of the unit tests (slow, run manually)               |
| `npm run test:lighthouse` | Lighthouse budgets against `dist/` (run `build` first)                        |
| `npm run typecheck`       | TypeScript check                                                              |
| `npm run lint`            | ESLint                                                                        |
| `npm run format`          | Format everything with Prettier                                               |
| `npm run format:check`    | Check the formatting, as CI does                                              |

### CI and deployment

Work happens on the `dev` branch. Every push to `dev` or `main` and every pull request runs, in [GitHub Actions](.github/workflows/ci.yml): the dependency audit, lint, the formatting check, the type check, unit tests with the coverage gate, the build, the end-to-end and accessibility tests and the Lighthouse budgets, and the run's summary lists every assertion the change removed or rewrote, so a test changed to pass is seen at review, and any test that passed only on its retry, so a flake is seen the day it happens. Mutation testing runs separately, by hand: the [Mutation testing workflow](.github/workflows/mutation.yml) ("Run workflow" in the Actions tab) runs Stryker on GitHub's servers, writes the score per file to the run summary and uploads the HTML report. `main` is production and is protected: changes reach it only through a pull request from `dev` with passing checks, and only `main` deploys. The deploy uploads the build its run has just tested to Cloudflare Pages, which builds nothing itself, then asks the upload for its headers, its redirects and its 404 page. After each deploy the `@smoke` tests run against the live site, and the [Live workflow](.github/workflows/live.yml) runs them again every morning, then fetches every external link the page carries (LinkedIn aside, which refuses automated requests). Every workflow's token can only read; the deploy job's upload step alone holds the token that publishes.

### Editing content

All text lives in data files, not in components:

| File                                              | Content                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/features/Homepage/profile.ts`                | Name, job title, the line over the headline, headline, target roles, location (search data only), bio, the footer's heading and note, LinkedIn                                                                                                                                                       |
| `src/features/Homepage/recommendationsData.ts`    | The nine references on /references/, quoted word for word, where each came from (LinkedIn or email), the three that lead, each one's pull-quote and marked phrase, and the page's heading and lead                                                                                                   |
| `src/features/Homepage/howITestData.ts`           | The "How I test" section: my story and the four pipeline stages                                                                                                                                                                                                                                      |
| `src/features/Homepage/howIUseAIData.ts`          | The "How I use AI" section: its big line and the four agent/me pairs, each with its lead                                                                                                                                                                                                             |
| `src/features/Homepage/MainHeader/photo.ts`       | The alt text of the photograph the page opens on: who is in it and what he is doing                                                                                                                                                                                                                  |
| `src/features/Homepage/DeskPhoto/deskPhoto.ts`    | The alt text of the photograph between those two sections: the two screens and what is on them                                                                                                                                                                                                       |
| `src/features/Homepage/skillsData.ts`             | Testing, automation and programming skills, tools and languages for "Skills & learning"                                                                                                                                                                                                              |
| `src/features/Homepage/experienceData.ts`         | Experience, and courses for the "Learning" list in "Skills & learning"                                                                                                                                                                                                                               |
| `src/features/Homepage/Portfolio/projectsData.ts` | Projects: off the site since 13 December 2026, when the hub that held the section went, and kept for the next project (this site's card with its CI gates, a featured card's numbers and screenshots, `caseStudy` write-ups, their brief/research/solution/value stories and developer/tester views) |
| `src/features/Homepage/Portfolio/pipelineData.ts` | The CI checks shown in the case study's tester view, and the gates on this site's card with their typical times                                                                                                                                                                                      |
| `src/features/ThisSite/pagesData.ts`              | The test strategy's five pages under /this-site/: their parts, tables and dated results                                                                                                                                                                                                              |

Search engines get the same facts as structured data, built from these files (`structuredData.ts`). The share card for link previews, `public/og-image-2026-12-17-fall-hd.jpg`, is the hero itself – the photograph with the name, the headline and the address over it – so redraw it when any of them change, under a new name: LinkedIn keeps its own copy of whatever it has already fetched from that address.

To add a case study, fill in the `caseStudy` field of a project in `projectsData.ts`. The project then shows as a card whose "Case study" button opens the full write-up. Keep this README's case study in step with the one on /this-site/.
