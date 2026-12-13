import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// GitHub Pages serves the page as it is and cannot send headers, so the
// content security policy travels in the built page itself, with a hash for
// every inline script (scripts/prerender.ts). These tests are all that keeps
// it honest: a policy that is too tight breaks the page silently for a
// visitor, and one that is too loose is worth nothing.

// Every refusal the browser reports as the page runs, in the order it comes.
const watchRefusals = async (page: Page) => {
  await page.addInitScript(() => {
    const refused: string[] = [];
    Object.assign(window, { refused });
    document.addEventListener("securitypolicyviolation", (event) => {
      refused.push(`${event.violatedDirective}: ${event.blockedURI}`);
    });
  });

  return () =>
    page.evaluate(() => (window as unknown as { refused: string[] }).refused);
};

test("the built page carries a policy, with a hash for every inline script", async ({
  homePage,
}) => {
  await homePage.goto();

  const content = (await homePage.head.policy()) ?? "";
  expect(content).toContain("default-src 'self'");
  // styled-components writes the page's styles into the document.
  expect(content).toContain("style-src 'self' 'unsafe-inline'");
  expect(content).toContain("object-src 'none'");
  expect(content).toContain("base-uri 'self'");
  // Scripts are allowed by hash alone: no 'unsafe-inline', no 'unsafe-eval'.
  expect(content).not.toContain("script-src 'self' 'unsafe");
  expect(content).not.toContain("'unsafe-eval'");
  // Nothing outside the site is loaded any more: the live CI badge was the
  // one external image, in the case study, which left the site with the hub
  // on 2026-12-13. The prerender still reads external images off each page
  // and allows each by its own directory, never a whole origin, so a badge
  // that comes back is allowed by that one directory alone.
  expect(content).toContain("img-src 'self'");
  expect(content).not.toContain("img-src 'self' http");
  expect(content).not.toContain("*");

  const hashes = content.match(/'sha256-[A-Za-z0-9+/=]+'/g) ?? [];
  expect(hashes).toHaveLength(await homePage.head.inlineScripts.count());
});

// Every page of the site carries a policy of its own, with its own hashes,
// so both the homepage and a strategy page are walked.
test("nothing the page does breaks its own policy", async ({
  page,
  homePage,
  thisSitePage,
}) => {
  const refusals = await watchRefusals(page);

  await homePage.goto();
  await expect(homePage.hero.heading).toBeVisible();

  // The dark theme's styles are written in as the page renders again.
  await homePage.footer.themeSwitch.click();
  expect(await refusals()).toEqual([]);

  // The watcher's array is the page's own, so a fresh one starts here. The
  // strategy's pages carry their own policy, with the hashes of their own
  // inline scripts; the hub and its case study stood here until 2026-12-13.
  await thisSitePage.goto("/this-site/framework/");
  await expect(thisSitePage.heading).toBeVisible();
  await thisSitePage.footer.themeSwitch.click();

  expect(await refusals()).toEqual([]);
});
