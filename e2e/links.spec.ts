import { test, expect } from "./fixtures";

// Every link that leaves the page still leads somewhere. It runs against the
// live site once a day (npm run test:e2e:links, the Live workflow), never in
// the deploy gate: another site being down for an hour must not stop a
// release. playwright.config.ts leaves this file out of every other run.
//
// LinkedIn is left out: it answers automated requests with status 999, so a
// check could only ever warn, and a warning on every run is soon ignored. The
// LinkedIn address is checked word for word in the unit and seo tests instead,
// which catches the realistic way it breaks, a typo.
test("every external link leads to a page that answers @desktop", async ({
  page,
  request,
  homePage,
}) => {
  // A free host can take half a minute to wake, and that is still an answer.
  test.setTimeout(180_000);
  await homePage.goto();

  const hrefs = await test.step("collect the external links", async () => {
    // Hidden ones too: a closed case study stays in the page, its links with it.
    const all = await page
      .getByRole("link", { includeHidden: true })
      .evaluateAll((links) =>
        links
          .filter((link) => link.getAttribute("target") === "_blank")
          .map((link) => link.getAttribute("href") ?? ""),
      );
    return [...new Set(all)].filter(
      (href) => !new URL(href).hostname.endsWith("linkedin.com"),
    );
  });

  // The GitHub profile, the repository, the CI badge and workflow, the tests.
  expect(hrefs.length).toBeGreaterThanOrEqual(4);

  // Redirects are followed, so each status is the page's own answer.
  const answers: { href: string; status: number }[] = [];
  for (const href of hrefs) {
    await test.step(href, async () => {
      const response = await request.get(href, {
        failOnStatusCode: false,
        maxRedirects: 5,
        timeout: 60_000,
      });
      answers.push({ href, status: response.status() });
    });
  }

  // The ones that failed, with their status, so a failure names them.
  expect(
    answers
      .filter(({ status }) => status >= 400)
      .map(({ href, status }) => `${status} ${href}`),
  ).toEqual([]);
});
