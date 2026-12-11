import { test, expect } from "./fixtures";

test.describe("Back to top", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("is hidden at the top and appears once the page has moved", async ({
    homePage,
  }) => {
    await expect(homePage.backToTop.link).toBeHidden();

    // Still hidden a little way down. The ring has moved by then, which
    // shows the button has read the scroll and chosen to stay away: at the
    // very top "hidden" is also what the page says before its script runs,
    // and a button stuck on passed that check (found on 2026-11-21).
    await homePage.jumpToY(200);
    await expect.poll(() => homePage.backToTop.ringFilled()).toBeGreaterThan(0);
    await expect(homePage.backToTop.link).toBeHidden();

    await homePage.jumpTo(0.5);
    await expect(homePage.backToTop.link).toBeVisible();
    await expect(homePage.backToTop.link).toHaveAttribute("href", "#top");
  });

  test("sizes itself for the screen, in the window's bottom-right corner @desktop", async ({
    page,
    homePage,
  }) => {
    // Width of the window, then the button's size and its gap to the
    // window's right and bottom edges: a desktop, a tablet and a phone.
    // Never under 44px, a finger's width.
    for (const [width, size, gap] of [
      [1440, 56, 24],
      [1000, 48, 24],
      [600, 44, 16],
    ]) {
      await test.step(`${width}px wide`, async () => {
        await page.setViewportSize({ width, height: 800 });
        await homePage.jumpTo(0.5);
        await expect(homePage.backToTop.link).toBeVisible();

        const box = (await homePage.backToTop.link.boundingBox())!;
        expect(box.width).toBe(size);
        expect(box.height).toBe(size);
        const windowWidth = await homePage.contentWidth();
        expect(windowWidth - (box.x + box.width)).toBe(gap);
        // It keeps that place for as long as it shows: nothing lifts it.
        const windowHeight = await homePage.windowHeight();
        expect(windowHeight - (box.y + box.height)).toBe(gap);
      });
    }
  });

  test("fills its ring as the page scrolls", async ({ homePage }) => {
    await homePage.jumpTo(0.25);
    await expect.poll(() => homePage.backToTop.ringFilled()).toBeCloseTo(25, 0);

    await homePage.jumpTo(0.75);
    await expect.poll(() => homePage.backToTop.ringFilled()).toBeCloseTo(75, 0);

    await homePage.jumpTo(1);
    await expect
      .poll(() => homePage.backToTop.ringFilled())
      .toBeCloseTo(100, 0);
  });

  test("goes back to the top, and hides there", async ({ homePage }) => {
    await homePage.jumpTo(0.6);
    await homePage.backToTop.link.click();

    await expect.poll(() => homePage.scrollY()).toBe(0);
    await expect(homePage.backToTop.link).toBeHidden();
  });

  // Until 2026-11-30 it stayed in sight at the end of the page, resting
  // above the footer. Now it goes as soon as any of the footer is in the
  // window, the wave the footer opens on included.
  test("goes when the footer comes into the window, and returns once it has left", async ({
    page,
    homePage,
  }) => {
    const footer = homePage.footer.root;
    // By its label: hidden, the button has no role to find it by.
    const button = homePage.backToTop.byLabel;

    await test.step("part way down, the footer far below: in sight", async () => {
      await homePage.jumpTo(0.5);
      await expect(footer).not.toBeInViewport();
      await expect(homePage.backToTop.link).toBeVisible();
    });

    await test.step("at the very end of the page: hidden, and out of the tab order", async () => {
      await homePage.jumpTo(1);
      await expect(footer).toBeInViewport();
      await expect(homePage.backToTop.link).toBeHidden();
      // Not only unseen: away from the keyboard and from screen readers.
      await expect(button).toHaveCSS("visibility", "hidden");
      await expect(button).toHaveAttribute("aria-hidden", "true");
      await expect(button).toHaveAttribute("tabindex", "-1");
      // So it can never cover the footer's icons or the theme switch (the
      // user's rule), which are in view here.
      for (const name of ["GitHub", "LinkedIn"] as const) {
        await expect(homePage.footer.socialLink(name)).toBeInViewport();
      }
      await expect(homePage.footer.themeSwitch).toBeInViewport();
    });

    await test.step("back up, the footer's top edge just under the window: in sight again", async () => {
      await footer.evaluate((element) => {
        const top = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: top - window.innerHeight - 8,
          behavior: "instant",
        });
      });
      await expect(footer).not.toBeInViewport();
      await expect(homePage.backToTop.link).toBeVisible();
      await expect(button).not.toHaveAttribute("aria-hidden");
      await expect(button).not.toHaveAttribute("tabindex");
    });

    await test.step("a few pixels down, the footer's top edge in the window: gone again", async () => {
      await page.evaluate(() =>
        window.scrollBy({ top: 16, behavior: "instant" }),
      );
      await expect(footer).toBeInViewport();
      await expect(homePage.backToTop.link).toBeHidden();
      await expect(button).toHaveCSS("visibility", "hidden");
    });
  });

  test("in a short window stays hidden while the footer's last line is in view @desktop", async ({
    page,
    homePage,
  }) => {
    // Too short to show the whole footer: only its end fits, the line with
    // the icons and the theme switch, where the button used to find a place
    // of its own.
    await page.setViewportSize({ width: 1280, height: 400 });
    await homePage.jumpTo(1);

    for (const name of ["GitHub", "LinkedIn"] as const) {
      await expect(homePage.footer.socialLink(name)).toBeInViewport();
    }
    await expect(homePage.footer.themeSwitch).toBeInViewport();
    await expect(homePage.backToTop.link).toBeHidden();
    // By its label: hidden, the button has no role to find it by.
    const button = homePage.backToTop.byLabel;
    await expect(button).toHaveCSS("visibility", "hidden");
  });

  test("takes the button colours of each theme", async ({ page, homePage }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await homePage.goto();
    await homePage.jumpTo(0.5);
    // Light: the olive (#4D6B14) with a white arrow and ring.
    await expect(homePage.backToTop.link).toHaveCSS(
      "background-color",
      "rgb(77, 107, 20)",
    );
    await expect(homePage.backToTop.link).toHaveCSS(
      "color",
      "rgb(255, 255, 255)",
    );

    // The theme switch is in the footer, where the button is hidden, so
    // back up the page for another look at it.
    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await homePage.jumpTo(0.5);
    // Dark: Wasabi (#D9E436) with a plum-black arrow and ring.
    await expect(homePage.backToTop.link).toHaveCSS(
      "background-color",
      "rgb(217, 228, 54)",
    );
    await expect(homePage.backToTop.link).toHaveCSS("color", "rgb(34, 22, 29)");
  });
});
