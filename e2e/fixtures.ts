import { test as base, type Locator, type Page } from "@playwright/test";
import { HomePage } from "./pages/HomePage";
import { ReferencesPage } from "./pages/ReferencesPage";
import { ThisSitePage } from "./pages/ThisSitePage";

export const test = base.extend<{
  homePage: HomePage;
  referencesPage: ReferencesPage;
  thisSitePage: ThisSitePage;
  noGithubApi: void;
}>({
  // The page object for the homepage. It does not open the page:
  // a test sets what the visit starts from (the colour scheme, storage, a
  // script) before it calls homePage.goto().
  // In the array form, as noGithubApi is: a fixture function named
  // homePage reads to the React hooks rule as a component calling use().
  homePage: [
    async ({ page }, use) => {
      await use(new HomePage(page));
    },
    { scope: "test" },
  ],

  // /references/, the nine references' own page since 2026-12-13.
  referencesPage: [
    async ({ page }, use) => {
      await use(new ReferencesPage(page));
    },
    { scope: "test" },
  ],

  // The test strategy's pages under /this-site/, which goto() opens by path.
  thisSitePage: [
    async ({ page }, use) => {
      await use(new ThisSitePage(page));
    },
    { scope: "test" },
  ],

  // The projects section is static. Any call to the GitHub API is a
  // regression, because unauthenticated calls are rate-limited and would
  // break the page.
  noGithubApi: [
    async ({ page }, use) => {
      const githubCalls: string[] = [];
      await page.route("https://api.github.com/**", (route) => {
        githubCalls.push(route.request().url());
        return route.abort();
      });

      await use();

      if (githubCalls.length > 0) {
        throw new Error(
          `Unexpected GitHub API calls: ${githubCalls.join(", ")}`,
        );
      }
    },
    { auto: true },
  ],
});

export { expect } from "@playwright/test";

// Whatever the page throws while it runs, in the order it threw. A spec that
// also wants console errors or DOM changes pushes those into the same array.
export const pageErrors = (page: Page) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
};

// clock.install() leaves the page's clock running on in real time, so an
// animation can start and end while an assertion waits, and a check for its
// absence passes once it is over. This stops the clock half a second on;
// only clock.runFor() moves it after. Called before page.goto(), it stops
// the clock for the page about to open too.
export const pauseClock = async (page: Page) =>
  page.clock.pauseAt(await page.evaluate(() => Date.now() + 500));

// Resolves once the browser counts `ratio` of the element in view. An
// observer the page made earlier is told in the same round or an earlier
// one, so whatever the page starts on seeing the element has begun by then.
export const inView = (locator: Locator, ratio: number) =>
  locator.evaluate(
    (element, ratio) =>
      new Promise<void>((done) => {
        const watch = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.intersectionRatio >= ratio)) {
              watch.disconnect();
              done();
            }
          },
          { threshold: ratio },
        );
        watch.observe(element);
      }),
    ratio,
  );
