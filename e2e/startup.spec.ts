import { test, expect, pageErrors } from "./fixtures";
import type { HomePage } from "./pages/HomePage";

// The page in a browser that is not friendly: storage blocked, an address
// that cannot be decoded, a bundle that never arrives. All three used to
// leave a recruiter looking at a page that did nothing, or at nothing at
// all, and none of them needs anything unusual of a visitor.

// Nothing may throw as the page starts: the first statements of index.tsx run
// before React renders, so one throw there leaves the build's static copy on
// screen with no app behind it.
// The app is in charge, not the build's copy of the page: the copy's own
// styles go once React has it (usePrerenderCleanup), and the theme switch
// only answers when there are handlers on the page.
const expectAliveAndWell = async (homePage: HomePage) => {
  await expect(homePage.head.prerenderedStyles).toHaveCount(0);
  const background = await homePage.body.evaluate(
    (body) => getComputedStyle(body).backgroundColor,
  );

  await homePage.footer.themeSwitch.click();

  await expect(homePage.body).not.toHaveCSS("background-color", background);
};

test("works with storage blocked, as in a private window @smoke", async ({
  page,
  homePage,
}) => {
  // Safari's private windows and "block all cookies" make every read throw,
  // rather than return nothing.
  await page.addInitScript(() => {
    const refuse = () => {
      throw new DOMException("The operation is insecure.", "SecurityError");
    };
    for (const target of [window, Window.prototype]) {
      for (const name of ["localStorage", "sessionStorage"]) {
        try {
          Object.defineProperty(target, name, {
            configurable: true,
            get: refuse,
          });
        } catch {
          // Not redefinable here; the other target covers it.
        }
      }
    }
  });
  const errors = pageErrors(page);

  await homePage.goto();

  // The block itself has to work, or the test proves nothing.
  const blocked = await page.evaluate(() => {
    try {
      return !window.localStorage;
    } catch {
      return true;
    }
  });
  expect(blocked).toBe(true);
  await expectAliveAndWell(homePage);
  expect(errors).toEqual([]);
});

test("works from an address that cannot be decoded", async ({
  page,
  homePage,
}) => {
  const errors = pageErrors(page);

  // Valid escaping, but not valid UTF-8: decodeURIComponent throws on it.
  await homePage.goto("./#%E0%A4");

  // The hero's headline, the page's first line, proves the app drew it.
  await expect(homePage.hero.heading).toBeVisible();
  await expectAliveAndWell(homePage);
  expect(errors).toEqual([]);
});

test.describe("when the bundle never arrives", () => {
  // The dark theme hides the build's copy of the page until the app has drawn
  // it (index.html), so this is where a page hidden for good would show.
  test.use({ colorScheme: "dark" });

  test("the build's copy of the page is shown instead", async ({
    page,
    homePage,
  }) => {
    await page.route("**/*.js", (route) => route.abort());

    await homePage.goto();

    await expect(homePage.body).not.toHaveAttribute("data-prerendered", {
      timeout: 10000,
    });
    await expect(homePage.hero.heading).toBeVisible();
    await expect(homePage.footer.root).toBeVisible();
  });
});
