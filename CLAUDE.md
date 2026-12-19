# CLAUDE.md

Guidance for AI agents (Claude Code) working in this repository.

## Project overview

Personal portfolio homepage of **Szymon Rojek**, Test Engineer (data migration, SQL and API testing) who also builds front-end.
Live: https://szymonrojek.com/ (Cloudflare Pages since 2026-12-19, the domain bought at Cloudflare too; `public/_headers`, `public/404.html`, `homepage` field in `package.json`). GitHub Pages served it until that day and still holds a copy, so the old https://szymonrojek.github.io/homepage/ redirects there until Pages is unpublished (`public/CNAME` goes with it).

A homepage aimed at recruiters for test automation and QA roles, developer roles too through the `#case-study-homepage-developer` link, with pages beside it: the nine references at `/references/`, which opens on a photograph since 2026-12-15, and the test strategy's five pages under `/this-site/`. **Two sections left the homepage on 2026-12-13**: the nine references, to `/references/`, so the homepage ends on Skills, and the whole "This site" section — its case study and the live CI gates with it — which went first to the strategy's hub and then off the site altogether, when the user had the hub page itself removed the same day ("for now": the components and the data stay in the repository). The top bar is parted into two groups with that: the four links that scroll the homepage, then References, a page of its own, and "This site", which leads nowhere itself and opens the five strategy pages when the pointer reaches it. Its theme is a tester who also builds software, told with as little repetition as possible: each fact lives in one place. The page part by part, and every design decision behind it, is in `.claude/rules/page-design.md`.

The site itself is a showcase: it is built in React + TypeScript and tested with Vitest, Playwright and axe in CI. Keep it that way. New behaviour gets tests.

## Tech stack

- **React 19** + **TypeScript** (strict), started in `src/index.tsx`: `hydrateRoot` over the build's copy when the visit matches it, else `createRoot`
- **Vite 8** (`@vitejs/plugin-react`, `vite-plugin-svgr`), `base: "/"`
- **Prerender:** `npm run build` runs `vite build`, then `node scripts/prerender.ts` (Node 22.18+ runs TypeScript directly; CI uses Node 24), which renders `src/entry-server.tsx` in Node for every address in `sitePaths` and writes each page, its CSS, its head and its JSON-LD into its own `index.html` (`dist/index.html`, `dist/references/index.html`, `dist/this-site/<slug>/index.html`; `/this-site/` itself is a folder, whose `index.html` comes from `public/` and only sends a visitor to the first page)
- **Redux Toolkit 2** + **react-redux 9** for the theme state
- **styled-components 6** with `ThemeProvider` (`themeLight` / `themeDark`) and `styled-normalize`. `DefaultTheme` is typed from `themeLight` in `src/styled.d.ts`.
- **color-alpha** for transparent colours (typed in `src/vite-env.d.ts`)
- **ESLint 9** with typescript-eslint and **eslint-plugin-playwright** on `e2e/**` (`eslint.config.js`), and **Prettier 3**
- **Vitest** + **Testing Library** (jsdom): setup in `src/setupTests.ts`, config in the `test` block of `vite.config.ts`
- **Playwright** + **@axe-core/playwright**: `playwright.config.ts`, tests in `e2e/`
- **GitHub Actions** (`.github/workflows/`): `ci.yml` gates every push and PR (`npm audit`, lint, `prettier --check`, typecheck, unit tests with a coverage gate, build, e2e, Lighthouse budgets) and deploys from `main` alone, then runs the `@smoke` tests against the live site; `live.yml`, `safari.yml`, `flaky.yml`, `firefox.yml` and `mutation.yml` run on a schedule or by hand. **A push that touches only documents (any `*.md`, `docs/`, `.claude/`) builds, tests and deploys nothing** (the user's rule, 2026-12-19): it cannot change one byte of the site, so `ci.yml`'s `changes` job skips every job after it, and nothing is built or tested for such a change locally either. Workflow by workflow: `.claude/rules/ci-and-release.md`.

## Git workflow (mandatory)

`main` is production: every push to it deploys the live site. These rules are fixed; do not change or skip them, and do not treat an earlier approval as permission for a later step.

1. Work and commit on the **`dev`** branch only. Never commit on `main`.
2. **Always ask the user before any `git push`**, including to `dev`. Wait for an explicit yes.
3. Changes reach `main` only through a **Pull Request `dev → main`** that **the user merges** on GitHub. Open the PR only when the user asks; never merge it yourself.
4. `main` always comes last: local checks → push to `dev` (CI runs lint, typecheck and tests, no deploy) → user reviews → PR → user merges → deploy.

This is enforced in four places:

- **GitHub ruleset on `main`:** no direct pushes, PR required, CI must pass, no bypass (not even for the admin account the agent uses).
- **`.claude/settings.json`:** `deny` blocks `git push` to `main` and `gh pr merge`; `ask` requires approval for every other `git push`.
- **CI:** `.github/workflows/ci.yml` deploys only from `main`.
- **Cloudflare Pages:** the site is published only by that deploy job (the project has no Git connection, so Cloudflare builds nothing, and the token that uploads is a repository secret given to that one step), so there is no branch to push to and no deploy command in the repository.

## Writing tests (mandatory)

Tests are written **after** the code is built, and **only when the user has said yes to writing them**. This is his rule (2026-12-17) and it does not bend:

1. While building a feature or a fix, change the code alone. Don't write or update a unit test, a spec or a page object as you go.
2. When the code is done, **list the tests the change needs** — the specs whose assertions the change has made stale, and the new behaviour that has none — in a few lines, and wait for his go-ahead before writing any of them.
3. Whether the change is covered is settled in **one run before the PR**, not during the work.

Leaving the suite stale for a while is the cost he has chosen: waiting for tests to be written and run after every step is slower than fixing them in one pass at the end. A change that leaves assertions stale is therefore not "broken" — it is unfinished in a way he has approved, so say which tests are waiting rather than quietly writing them.

## Commands

```bash
npm run dev        # dev server on http://localhost:3000/ (npm start is an alias)
npm run build      # production build into dist/, then the prerender writes the page into dist/index.html
npm run preview    # serve dist/ locally
npm test           # Vitest in watch mode (npx vitest run for a single run)
npm run test:coverage  # single Vitest run with v8 coverage and thresholds (CI runs this)
npm run test:changed   # only the unit tests affected by the uncommitted changes (npx vitest run --changed origin/main for the whole branch)
npm run test:e2e   # Playwright: builds, serves on :4173, runs desktop + mobile projects (SAFARI=1: the five Safari projects, macOS 14+ only; FIREFOX=1: desktop Firefox, CI only)
npm run test:e2e:agent -- e2e/x.spec.ts   # one spec (or the suite): JSON into audit/run.json, a few lines from scripts/e2e-summary.ts, an HTML report left behind
npm run test:e2e:smoke     # the @smoke tests alone, as a quick check that the page still works
npm run test:e2e:live      # the @smoke tests against the live site (BASE_URL), no build; CI runs it after each deploy
npm run test:e2e:links     # every external link on the live site fetched (LinkedIn left out); the Live workflow runs it daily
npm run test:e2e:flaky -- e2e/x.spec.ts   # the same spec five times over, to catch a flake
npm run test:e2e:report    # open the last run's HTML report in a browser (nothing to read into context)
npm run test:e2e:serve     # build once and serve :4173, so repeated runs don't rebuild
npm run test:e2e:changed   # only the specs changed since HEAD (npx playwright test --only-changed origin/main for the whole branch); it fails rather than pass quietly when nothing matches
npm run test:lighthouse  # Lighthouse CI budgets against dist/ (run npm run build first)
npm run test:count     # how many tests there are: runs Vitest once, only lists Playwright (the README's figures come from here)
npm run test:mutation -- --mutate src/x.ts   # Stryker on one file, minutes; the whole project belongs in the Mutation workflow (monthly, or "Run workflow" with a since ref), not on your machine
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
npm run format     # Prettier --write
npm run format:check   # Prettier --check, as CI runs it
npm run skills:refresh # re-copy the three Playwright agent skills into ~/.claude/skills (after a @playwright/cli bump)
```

> Stryker note: `@stryker-mutator/vitest-runner` does not activate mutants with Vitest 5 (0 tests ran per mutant, giving a false 13.6% score), so `stryker.config.json` uses the command runner with `coverageAnalysis: "off"` and long timeouts. Check `testsCompleted` in `reports/mutation/mutation.json` before trusting a low score.

> Playwright note: on macOS 12 Playwright cannot install its own Chromium. Local runs therefore use the installed Google Chrome (`channel: "chrome"`), and CI uses the bundled Chromium. WebKit doesn't run on macOS 12 at all (Playwright refuses it, its macOS 15 build needs `libswiftObservation.dylib`, which macOS 12 lacks, and the Mac's own Safari is 15.6, too old for container queries), so the Safari projects run only in the `Safari` workflow on GitHub.

## Architecture

What each part of the page is and why, is in `.claude/rules/page-design.md`. This is only the map.

```
src/
  index.tsx                   # passes the address's path to App; hydrates the build's copy on a light visit with no case study open, else renders anew (flushSync)
  entry-server.tsx            # render(path): a page as HTML + CSS, with the head's preloads, JSON-LD and (off the homepage) its own head, in Node; sitePaths (its test needs no browser)
  styled.d.ts                 # DefaultTheme = typeof themeLight
  core/
    routes.ts                 # the whole site's addresses: referencesPath, sitePaths (the build's, the sitemap's too) and routeFor(pathname) -> home | references | this-site (an address with no page of its own, /this-site/ included, is the homepage)
    head.ts                   # PageHead (title, description, url) and absolute(): the shape every page but the homepage fills for its own head
    store.ts                  # createAppStore(preloadedState) (theme, projectView); saveThemeChoice saves only a theme the visitor chose
    hooks.ts                  # useAppDispatch, useAppSelector (use these, not the plain hooks)
    App/                      # ThemeProvider, Normalize, GlobalStyle, theme.ts (palette + themes), contentColumn.ts (width and gutters); draws the homepage, the references or a strategy page by the path (routeFor)
    ErrorBoundary/            # keeps the email address and the links on screen if a render throws
  common/
    themeSlice.ts             # starts light; loadThemeState (the saved choice, else the OS); toggleTheme(osIsDark) drops the choice when back on the OS theme; systemThemeChanged
    useSystemTheme.ts         # listens to prefers-color-scheme changes (used in App)
    usePrerenderCleanup.ts    # after the first render: removes the static copy's styles and its dark-theme mark
    decodeHash.ts             # a #hash read that survives "#%"; both readers run before React draws
    useDecode.ts, decoding.ts # a small label's words decoding into place once in view (the hero's line, Experience's label)
    useTypewriter.ts          # the footer heading's ending typed as it comes into view, each time the footer is reached
    useInitialScroll.ts       # saves the position while scrolling (not only on pagehide, which an iPhone may skip: issue #26); a reload returns to it, a link visit jumps to its #section, both instant
    ThemeSwitch/              # square icon button "Dark mode" (aria-pressed): a moon in light, a sun in dark
  features/Homepage/
    index.tsx                 # page composition
    profile.ts                # CONTENT: name, title, tagline, bio, lookingFor, contactHeading, teamNote, LinkedIn
    howITestData.ts           # CONTENT: the "How I test" intro and its stages
    howIUseAIData.ts          # CONTENT: the "How I use AI" big line and its pairs
    skillsData.ts             # CONTENT: testing, automation and programming skills, tools, languages
    experienceData.ts         # CONTENT: jobs, education (the "Learning" column in Skills)
    recommendationsData.ts    # CONTENT: the nine references word for word, the page's heading and its lead (who wrote them)
    email.ts                  # CONTENT: the contact address
    structuredData.ts         # JSON-LD (WebSite + ProfilePage/Person) from profile, skills and githubUserName
    MainHeader/photo.ts       # CONTENT: the alt text of the photograph the page opens on
    MainHeader/sizes.ts       # the headline's size, its one-line width and (for the portrait, unused since 2026-12-15) the photo's height, as CSS expressions from the band's width
    TopBar/, MainHeader/ (incl. Portrait/), Experience/, Skills/, Recommendations/, Footer/   # MainHeader: a photograph band since 2026-12-15, its frame his own of 2026-12-17 (me-main-hero.webp, a light Plum Noir veil with one wide fall across it since that day, the words on it in white, the wave inside the band), so Portrait/ – the cut-out on its plum panel, its circles and rows – renders nowhere and waits here with its tests, as Portfolio does. TopBar: two groups since 2026-12-13, the four links that scroll the homepage, then References, a page of its own, and "Test strategy" (named "This site" until later that day), a button that leads nowhere and opens the five strategy pages when the pointer reaches it, on a click and from the keyboard, under a quiet "This site" caption (in the phone menu they stand open under the label and that caption). Recommendations is drawn on /references/ alone
    BackToTop/                # a round link to the top, fixed on the right; its ring fills with the scroll (progress.ts holds the sums)
    HowITest/, HowIUseAI/     # HowITest: the story, then four pipeline stages as an accordion (a row with one open on desktops, a closed column below); HowIUseAI reuses its title's styles and since 2026-12-18 opens on the photograph of my two screens (desk-wide.jpg / desk-phone.jpg, deskPhoto.ts for the alt text, all three moved here from DeskPhoto/, which the user had made a strip of its own on 2026-12-15): a full-bleed band 420 to 560px tall, the frame's own shape on a phone, under a flat Plum Noir veil, its big line on the picture in white with "mine" on Wasabi, and a wave along its foot rising in the section's own colour (Wave at="aiPhoto"). The hero took the same frame, cut closer, until it was given one of its own on 2026-12-17
    Section/, ButtonLink/     # shared primitives (Section also has BandSection, SectionLabel, sectionOpening, BigLine, Card, Chip, Chips, SectionIntro)
    Wave/                     # the four wave edges (under the hero, under How I use AI's photograph into its own band, under How I use AI into Experience, over the footer; Experience's into Skills went on 2026-12-13): one swell (the hero's turned, wave-hero.svg, carrying the hero's grid), its places and colours in styled.ts; the footer's rises from the page's own colour on every page
    Footer/SocialIcons/social.ts  # CONTENT: the GitHub and LinkedIn links
    Portfolio/                # the "This site" section: off the site since 2026-12-13, when the user had the strategy's hub, which had held it since that morning, removed. Nothing renders it; it waits here, with its tests, for the next project
      githubUserName.ts       # CONTENT: the GitHub user and profile URL
      projectsData.ts         # CONTENT: the projects, each case study's story and its developer and tester lenses
      pipelineData.ts         # CONTENT: this site's CI checks, shown in its own tester lens
      projectViewSlice.ts     # the open case study and the side to scroll to, read from #case-study-<repo>[-tester|-developer]
      Projects/, ProjectCard/, CaseStudy/, Story/, Pipeline/, FlowDiagram/
      Screens/                # the running app on the featured card: desktop + phone screenshots in the page's theme (screenshots/ holds the files)
  features/Page/              # styled.ts: the shell every page but the homepage wears (the opening band with the hero's grid and wave, Eyebrow, Title, Lead, Body)
  features/References/        # /references/: the nine references on a page of their own since 2026-12-13, in that shell, with Homepage/Recommendations in its body
    head.ts                   # its title, description, address and JSON-LD (WebPage + BreadcrumbList)
    styled.ts, photo.ts, me-references.webp   # the photograph the page has opened on since 2026-12-15 in place of the hero's band (his third frame of 2026-12-17, not mirrored – he sits on the right in the shot – with the two bulbs behind the glass blurred): the picture, the light Plum Noir veil with one wide fall across it, the white heading on it and the wave inside the band. photo.ts is CONTENT: its alt text
  features/ThisSite/          # the test strategy's pages under /this-site/: real HTML files, plain links between them, no client-side router
    pagesData.ts              # CONTENT: the strategy's name and review date, and the five pages (risks, levels, framework, pipeline, results), their parts and tables; the strategy's one home
    routes.ts                 # pagePath, pageNumber (the strategy's own; the site's routing is core/routes.ts)
    head.ts                   # each page's title, description and address, and its JSON-LD (WebPage + BreadcrumbList)
    index.tsx                 # a page: the homepage's TopBar (onHomepage false: its links lead back), an opening band, the list of pages beside its parts, the footer
    Blocks/                   # a part's paragraphs, lists and tables (stacked on phones)
scripts/
  prerender.ts                # after vite build: writes the page, its CSS, the JSON-LD and the content security policy into dist/index.html
  e2e-summary.ts              # a Playwright JSON report in a few lines; exits 1 if anything failed
e2e/
  fixtures.ts                 # `test` with the `homePage`, `referencesPage` and `thisSitePage` page objects, failing if the page calls api.github.com (the projects must stay static)
  pages/                      # Page Object Model: HomePage, made of one object per part of the page, ReferencesPage for /references/ and ThisSitePage for /this-site/; locators and actions, never assertions
  data/colours.ts             # the palette's colours as the browser reports them, written out (never imported from src)
  *.spec.ts                   # one per part of the page, plus layout, theme, fonts, accessibility, seo, prerender, startup, security, references and this-site (the pages of their own)
```

## Conventions (follow these)

- **Component layout:** `ComponentName/index.tsx` holds the JSX and `ComponentName/styled.ts` holds the styled-components. Small style-only primitives can live in `index.ts` alone (`ButtonLink`, `Section`).
- **Named exports** for components (`export const Footer = () => ...`). Slices default-export their reducer and name-export actions and selectors.
- **Selectors:** each slice defines a private `selectXState` and exports `selectX` helpers built on it.
- **Types:** strict TypeScript, no `any`. Type props with an interface next to the component. Unused function arguments are prefixed with `_`.
- **Theme tokens only:** never hard-code colours or breakpoints.
  - Use `theme.colors.*` (including `brand`, `featured`, `ai`, `dev`, `qa`, `primary` / `primaryHover` / `onPrimary`, `heroBand`, `terminal`), `theme.breakpoints.mobileMax | tabletVerticalMax | tabletHorizontalMax`, `theme.boxShadow` ("none": the design is flat, and only the filled header, `brand.barShadow`, the back-to-top button, `brand.pillShadow`, and How I test's four stages and the reference cards, `story.raise` / `story.raiseHigh`, have a shadow), `theme.borderRadius` (24px: cards, panels, the photo), `theme.borderRadiusSmall` (8px: buttons, links, marked words), `theme.fontBody` and `theme.fontDisplay` (both Poppins; h1–h4 take `fontDisplay` and semibold globally) and `theme.fontMono` (the system's monospace, no web font: the CI terminal).
  - Two colours (Plum Noir + Wasabi, since 2026-11-30): Plum Noir is the neutral base, Wasabi the **one accent** for links, buttons, the call to action, ticks, marked words and testing (`primary`, `brand.pop`, `brand.highlight`, `story.tick`, `quoteMark.text` and `qa.*` are one colour per theme; `theme.test.ts` checks it). The light theme takes the accent as an olive (`#4D6B14`, white on it), since Wasabi cannot be read on a light page; the footer, Plum Noir in both themes and the light theme's one dark block, takes Wasabi (`#D9E436`, the dark page's `#22161D` on it), since the olive cannot be read on Plum Noir. Every other section of the light theme is light (since 2026-12-08): How I use AI on a pale Wasabi (`aiBand`, `colors.ai`) and the featured project card on the bands' plum (`colors.featured`), both with the olive. Code (`dev`) is the ink. `brand` is one set per theme (`brandLight`, `brandDark`); `brand.photo` is the muted plum of the photo's panel, the menu button and the arrows in How I test. Don't bring back a second accent colour.
  - To add a colour, put it in `colorNames` in `theme.ts` and add the key to **both** themes. `themeDark` is typed as `typeof themeLight`, so a missing key is a type error.
  - Text colours must pass WCAG AA (4.5:1). The axe e2e test enforces this.
  - What the colours mean, how the bands alternate, where the decorations sit, the vertical rhythm, the page's width, the fonts and the icons: `.claude/rules/page-design.md`.
- Media queries follow this pattern: `@media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) { ... }`. The site is desktop-first.
- **SVGs** that need colouring are imported as components with `import XIcon from "./x.svg?react"` and styled through `currentColor`. Decorative images use a plain URL import with `<img src>`.
- **styled-components props** that only drive styling must be transient (`$moveToRight`).
- **Content changes** (profile, skills, experience, projects, quality, email, socials, the test strategy) go into the data files marked CONTENT above, not into JSX.
- **No request at runtime:** the projects are static data; the site used to call the GitHub API and showed recruiters an error box. Don't reintroduce one — the e2e fixture fails if the page calls `api.github.com`.
- **British English** for every word a visitor or README reader sees: "personalised", "colour", "behaviour", "practise" (verb) / "practice" (noun), "organisation". Code identifiers and CSS stay as they are (`color`, `behavior: "instant"`).
- External links: `target="_blank" rel="noreferrer"`, and every one of them says so to a screen reader, since `target="_blank"` is silent: `withNewTab()` from `src/common/newTab.ts` appends "(opens in a new tab)" to the link's `aria-label`, after the words it shows on screen (so Label in Name still holds). A label, not hidden words inside the link, because a hidden span's text joins the link's own without a space in jsdom and with one in a browser. Where the words are also on screen they live in one constant (`badgeLabel`, `tileDemoLabel`). The e2e `accessibility` spec fails on any external link whose name lacks the phrase. Decorative images: `alt=""`.
- **Privacy:** never put a phone number on the site.
- **Render without a browser:** the build renders the page in Node, so no module may touch `window`, `document` or `localStorage` on import or while rendering. Read them in effects, event handlers or `src/index.tsx`, and pass what the browser knows in through `createAppStore(preloadedState)`. `src/entry-server.test.tsx` runs in Node and fails otherwise. The browser hydrates the copy, so its first render must match the build's: the same tree and no output that depends on time or the browser (the footer year carries `suppressHydrationWarning`). The e2e `prerender` spec fails if React has to redraw the copy.
- **A browser that refuses:** everything the browser is asked for before React draws has to be guarded, since a throw there leaves the visitor the build's static copy with nothing behind it. Storage reads are in a `try` (`themeSlice`, `store`, `useInitialScroll`, and the two scripts in `index.html`), the `#hash` goes through `decodeHash`, an `ErrorBoundary` holds a render that throws, and the script after `#root` shows the copy 1.2 s after `load` if the app never ran, so a dark-theme visitor is never left with a page hidden for good. `e2e/startup.spec.ts` covers all four.
- **Unit tests** live next to the code as `*.test.ts(x)`. Components that use styled-components must be rendered inside `<ThemeProvider theme={themeLight}>`. Mock data modules with `vi.mock` when a test needs specific content.
- Formatting: 2 spaces, double quotes, semicolons (Prettier defaults). Run `npm run lint`, `npm run typecheck` and `npm run format` before committing; CI fails on `prettier --check`.
- Commits: short, lowercase, imperative English messages, matching the history (e.g. `fix tile background in dark theme`). One concern per commit or PR: never mix tooling changes with feature work.

## Verification checklist

- `npm run typecheck`, `npm run lint`, `npm run test:coverage`, `npm run build` and `npm run test:e2e` all pass with no new warnings.
- Check in the browser in **both light and dark mode** at mobile (≤767px), tablet (≤991px / ≤1199px) and desktop widths.
- Search: `dist/index.html`, `dist/references/index.html` and each `dist/this-site/**/index.html` hold the whole page (all nine references in full among them), `public/sitemap.xml` lists every address in `sitePaths`, and the e2e `seo`, `prerender`, `references` and `this-site` specs pass.
- The top bar's "This site" opens the five strategy pages as the pointer reaches it, on a click and from the keyboard, closes on Escape, on a click outside and on a chosen page, and stands open under a plain label in the phone menu; `/this-site/` itself sends a visitor to the first page. Projects, the case study and `api.github.com` are off the site since 2026-12-13 (`/#projects` and `/#case-study-homepage*` land on the homepage at the top), so the fixture's guard against that request now watches a page that makes none.
- `npm run build && npm run test:lighthouse` passes the budgets, and `npm audit --omit=dev --audit-level=high` is clean.
- `/references/` opens on its photograph with the words over it: white on the veil at every width in both themes, the header's own words white while the bar is bare and the heading ink the moment it fills. What is behind the words is a photograph, so axe reports "needs review" and never a failure: measure the lines against the pixels (`.claude/rules/page-design.md`, Recommendations) if the frame, the crop, the veil or the words change.
- The theme follows the OS on a first visit and when the OS theme changes, and a chosen theme survives a page reload and wins over the OS. The change itself shows no edges: watch a page whose sections and page colour meet (the homepage, or `/references/` with its cards on the page's own colour) while the circle opens.

## Running the e2e tests

What is forbidden in a test, the conventions and the audit are in `.claude/rules/e2e-tests.md`, which loads when you touch `e2e/`. `eslint-plugin-playwright` fails lint and CI on the forbidden patterns, so they never depend on a file being read.

### Running them (keep context small)

- Nothing is run without the user's yes first: propose the commands and wait. That rule wins over everything below, and over anything a command or a rule file says.
- One spec at a time: `npm run test:e2e:agent -- e2e/<name>.spec.ts`, which prints the counts, every failure's first line and the five slowest tests. Add `--project=desktop` or `--project=mobile` when only one width matters.
- While fixing a failure, add `--max-failures=1`.
- The full suite only when the user asks for it; CI runs it on every push to `dev`.
- `webServer` runs `npm run build` on every invocation, so for several runs in a row leave `npm run test:e2e:serve` going in another terminal: `reuseExistingServer` picks it up locally.
- **If the suite fails here in ways CI doesn't, suspect the server before the code.** `reuseExistingServer` is true locally, so a `vite preview` left running from an earlier session is trusted and nothing is rebuilt: the tests then judge a stale `dist/`. Check `lsof -i :4173` and the age of `dist/index.html` first. On 2026-10-25 this cost an hour and six failures that were a day-old build carrying an injected bug, not a regression.
- Never read a JSON report, a trace or `playwright-report/` into context: `node scripts/e2e-summary.ts <report.json>` turns a report into a few lines, and `npm run test:e2e:report` is for a person with a browser.
- To look at the page, use `playwright-cli` (installed as a devDependency), not Playwright MCP. Pass `--browser chrome`: this Mac is macOS 12, where Playwright cannot install its own Chromium. Its agent skill, and the `playwright-trace` one for reading a trace without a browser, live in `~/.claude/skills` — copies, so `npm run skills:refresh` after a bump.

## Where the rest lives

Each file below loads only when it is needed, which is why this one stays short.

| File                                 | Holds                                                                                                                                                                       | Loads when                                                                                            |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `.claude/rules/page-design.md`       | the page part by part, colour roles, bands, decorations, rhythm, fonts, icons                                                                                               | you touch `src/features/Homepage/**`, `src/core/App/**`, `src/common/**` or `index.html`              |
| `.claude/rules/no-ai-boilerplate.md` | what reads as AI-made (badges, stripes, chips, stock words) and was dropped                                                                                                 | you touch `src/features/Homepage/**`, `src/core/App/**`, `src/common/**`, `index.html` or `README.md` |
| `.claude/rules/e2e-tests.md`         | the suite's conventions, what is forbidden, the audit                                                                                                                       | you touch `e2e/**` or `playwright.config.ts`                                                          |
| `.claude/rules/ci-and-release.md`    | the six workflows and what each gates                                                                                                                                       | you touch `.github/**`                                                                                |
| `.claude/rules/prerender.md`         | the static copy, the head, the structured data, the content security policy                                                                                                 | you touch `scripts/**`, `src/entry-server.tsx` or `index.html`                                        |
| `docs/open-items.md`                 | the to-do list in priority order                                                                                                                                            | you ask what is left to do                                                                            |
| `src/features/ThisSite/pagesData.ts` | the public test strategy, as the site's /this-site/ pages: risks, traceability, levels, framework, gates, AI controls, dated results (`docs/test-strategy.md` points there) | the testing changes, or someone new reads the repository                                              |
| `docs/e2e-workflow.md`               | how the suite is run and audited, for a reader new to it                                                                                                                    | someone new reads the repository                                                                      |
| `/fix-issue <n>`                     | the flow for a bug reported as a GitHub issue                                                                                                                               | you invoke it                                                                                         |

A path rule loads on a Read, Write or Edit of a matching file, and on `cat`, `head` or `sed -n` of a single one — **not** on an edit made through a script. So when a change touches the page, the suite, CI or the build and you have not read a matching file, open the rule yourself first.
