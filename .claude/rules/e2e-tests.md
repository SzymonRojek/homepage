---
paths:
  - "e2e/**"
  - "playwright.config.ts"
---

# The e2e suite

The rules for `e2e/`. The commands for running it are in CLAUDE.md; `eslint-plugin-playwright` enforces what is forbidden, so lint and CI fail on it rather than relying on this file being read. Specs import `test`/`expect` from `e2e/fixtures.ts`, so GitHub is always mocked.

## Non-negotiable rules

- Never change a test to make it pass. If a test fails, say whether the fault is in the page or in the test, explain why, and wait for the user's decision.
- Forbidden, and `eslint-plugin-playwright` fails CI on each: `test.skip`, `test.fixme`, `.only`, `force: true`, `page.waitForTimeout`, a conditional `expect`, a test with no assertion, an unawaited assertion or action, and `isVisible()` where `toBeVisible()` belongs. Also forbidden, though no rule can see it: weakening an assertion. A branch on the viewport width is the one conditional a test may hold, since that is how one test covers both projects; the two that do it carry an `eslint-disable-next-line playwright/no-conditional-in-test -- <reason>` naming the width they split on, and every other conditional in a test fails CI.
- A new `page.waitForTimeout` fails lint: wait for the thing itself (`expect.poll`, `toPass`, a web-first assertion). Each one in the suite carries an `eslint-disable-next-line playwright/no-wait-for-timeout -- <reason>` line, and the reasons are the only ones that count: pacing a simulated scroll or wheel, and a dwell whose point is that nothing moved. Two are marked for replacement. Never add one without a reason of that kind.
- Every new or fixed test is shown failing against an injected bug before it counts as done. `audit/sabotage-patches/` keeps the bugs already used: `audit/` stays in the working tree and is never published, since everything in it but the two `.gitkeep` files is ignored.

## Conventions

- Page Object Model: tests reach the page through the `homePage` fixture (`e2e/pages/HomePage.ts`), made of one object per part of the page (`topBar`, `hero`, `howITest`, `howIUseAI`, `experience`, `skills`, `footer`, `backToTop`, `head`; `projects` and `references` left it on 2026-12-13 with their sections). A locator that names a part of the page lives in that part's object; an action or a measurement the page offers (open a case study, scroll in steps, how full the ring is) is a method there. Page objects never `expect`: every assertion stays in the spec, where a reader looks for it and where `playwright/expect-expect` can see it. Expected values (texts, colours, sizes) are test data and stay in the spec. `page` stays in a test for the browser itself: viewport, colour scheme, init scripts, clock, keyboard, mouse, routes. `homePage` does not open the page: set those first, then `homePage.goto()`. The two pages of their own have fixtures of their own, each holding the homepage's `TopBar`, `Footer` and `Head` objects: `referencesPage` (`e2e/pages/ReferencesPage.ts`, with the `References` object in it, opened with `referencesPage.goto()`), covered by `e2e/references.spec.ts`, and `thisSitePage` (`e2e/pages/ThisSitePage.ts`, with `Projects` in it, opened by path with `thisSitePage.goto("/this-site/risks/")`), covered by `e2e/this-site.spec.ts`.
- The example to copy: `e2e/back-to-top.spec.ts` is short and written wholly in the pattern above (the fixture, the page objects, assertions in the test, named steps). Read it before writing a new spec, and match it rather than an older one.
- Colours: the palette's colours that several specs check live in `e2e/data/colours.ts`, named as in `src/core/App/theme.ts` (`OLIVE`, `PLUM_NOIR`, `NIGHT_CARD`) but written out, never imported from the code under test, or a wrong colour there would pass. Inside `page.evaluate()` or `addInitScript()` the code runs in the browser, where those names do not exist: write the literal (`playwright/no-unsafe-references` fails lint otherwise).
- Locators: `getByRole` > `getByLabel` > `getByText` > `getByTestId`. No CSS chains, no XPath, no `nth()`. A CSS selector is allowed only for a document node with no accessible role (`meta`, `link`, `style`, `script`, `html`, `body`, `mark`, `details`) and for a structural step such as `locator("..")`.
- Web-first assertions only: `await expect(locator).toX()`, never `expect(await ...)`.
- Drive the pointer the way a hand does: a drag is `page.mouse.move(x, y, { steps })`, never one jump. Chromium selects text from a jump and Gecko does not, so `e2e/references.spec.ts`'s selection test failed in the first Firefox run (2026-12-13) on its own setup line, with the behaviour it checks never exercised. The same holds for anything the suite runs in three engines: when a test fails in one of them, read it before the page.
- Assert on content, values, counts, colours and state, not on visibility alone.
- Mock anything from outside the page with `page.route`; the fixture already fails a test that calls `api.github.com`.
- There is no backend, no auth and no database here, so there is no test data to prepare and no `storageState`: the page's state comes from the URL hash, `localStorage` and `prefers-color-scheme`, set with `page.goto("#...")`, `addInitScript` and `emulateMedia`. If a backend ever arrives, prepare data through the `request` fixture and authenticate in a setup project, never through the UI.
- Tags: `@desktop` and `@mobile` pick the project a test runs in (`grepInvert` in the config); `@smoke` marks the handful that must pass before anything else is believed — one per core promise of the page (`npm run test:count` counts them). Keep the set small, and don't tag the axe test: it takes 30 seconds.
- New page behaviour gets a test here; a bug gets one that fails on the old code.
- Before writing a helper or a fixture, check `e2e/pages/`, `e2e/fixtures.ts` and the specs for one that exists already.

## The audit

The suite is audited after every redesign, and otherwise a couple of times a year, for whether it really catches bugs (the counts, never which bug got through, go into the "Dated results" table in `src/features/ThisSite/pagesData.ts`, shown on /this-site/results/): `/e2e-setup` once, then `/e2e-audit-1-baseline`, `-2-coverage`, `-3-sabotage`, `-4-review`, `-5-fix <spec>` and `-6-verify`, in that order, each in a fresh session. Every step writes a report into `audit/` and stops, so the user reads it before the next one runs; the reports and the bug patches stay out of the repository. `.claude/agents/playwright-reviewer.md` is the read-only second opinion on a spec, and `docs/e2e-workflow.md` explains the whole arrangement for a reader who is new to it.

Two things an audit must do with the build, learned the hard way: **rebuild after the last restore**, because a loop that injects a bug, builds, then restores the source leaves `dist/` carrying that bug; and **stop the preview server it started**, since `vite preview` survives a terminated parent and the next local run will reuse it. A stale server plus a sabotaged build looks exactly like a regression in the page.
