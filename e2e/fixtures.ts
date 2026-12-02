import { test as base, type Locator, type Page } from "@playwright/test";

// The projects section is static. Any call to the GitHub API is a regression,
// because unauthenticated calls are rate-limited and would break the page.
export const test = base.extend<{ noGithubApi: void }>({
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

// The theme switch sits in the footer's last line, and more than one spec
// reaches for it.
export const themeSwitch = (page: Page) =>
  page.getByRole("contentinfo").getByRole("button", { name: "Dark mode" });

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
