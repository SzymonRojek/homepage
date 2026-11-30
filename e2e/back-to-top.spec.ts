import type { Page } from "@playwright/test";
import { test, expect, themeSwitch } from "./fixtures";

const backToTop = (page: Page) =>
  page.getByRole("link", { name: "Back to top", exact: true });

// Jumps, as the End key does; the page's smooth scrolling is for links.
const scrollTo = (page: Page, share: number) =>
  page.evaluate((part) => {
    const room = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(room * part), behavior: "instant" });
  }, share);

// How much of the ring is drawn, from 0 to 100: its length less the offset
// of the circle that carries one. Found by its label, not its role: while
// the button is hidden it has no role to find it by, and the ring already
// follows the page.
const ringFilled = (page: Page) =>
  page.getByLabel("Back to top", { exact: true }).evaluate((link) => {
    const drawn = link.querySelectorAll("circle")[1];
    return 100 - parseFloat(getComputedStyle(drawn).strokeDashoffset);
  });

test.describe("Back to top", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("is hidden at the top and appears once the page has moved", async ({
    page,
  }) => {
    await expect(backToTop(page)).toBeHidden();

    // Still hidden a little way down. The ring has moved by then, which
    // shows the button has read the scroll and chosen to stay away: at the
    // very top "hidden" is also what the page says before its script runs,
    // and a button stuck on passed that check (found on 2026-11-21).
    await page.evaluate(() =>
      window.scrollTo({ top: 200, behavior: "instant" }),
    );
    await expect.poll(() => ringFilled(page)).toBeGreaterThan(0);
    await expect(backToTop(page)).toBeHidden();

    await scrollTo(page, 0.5);
    await expect(backToTop(page)).toBeVisible();
    await expect(backToTop(page)).toHaveAttribute("href", "#top");
  });

  test("sizes itself for the screen, in the window's bottom-right corner @desktop", async ({
    page,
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
        await scrollTo(page, 0.5);
        await expect(backToTop(page)).toBeVisible();

        const box = (await backToTop(page).boundingBox())!;
        expect(box.width).toBe(size);
        expect(box.height).toBe(size);
        const windowWidth = await page.evaluate(
          () => document.documentElement.clientWidth,
        );
        expect(windowWidth - (box.x + box.width)).toBe(gap);
        // It keeps that place for as long as it shows: nothing lifts it.
        const windowHeight = await page.evaluate(() => window.innerHeight);
        expect(windowHeight - (box.y + box.height)).toBe(gap);
      });
    }
  });

  test("fills its ring as the page scrolls", async ({ page }) => {
    await scrollTo(page, 0.25);
    await expect.poll(() => ringFilled(page)).toBeCloseTo(25, 0);

    await scrollTo(page, 0.75);
    await expect.poll(() => ringFilled(page)).toBeCloseTo(75, 0);

    await scrollTo(page, 1);
    await expect.poll(() => ringFilled(page)).toBeCloseTo(100, 0);
  });

  test("goes back to the top, and hides there", async ({ page }) => {
    await scrollTo(page, 0.6);
    await backToTop(page).click();

    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(backToTop(page)).toBeHidden();
  });

  // Until 2026-11-30 it stayed in sight at the end of the page, resting
  // above the footer. Now it goes as soon as any of the footer is in the
  // window, the wave the footer opens on included.
  test("goes when the footer comes into the window, and returns once it has left", async ({
    page,
  }) => {
    const footer = page.getByRole("contentinfo");
    // By its label: hidden, the button has no role to find it by.
    const button = page.getByLabel("Back to top", { exact: true });

    await test.step("part way down, the footer far below: in sight", async () => {
      await scrollTo(page, 0.5);
      await expect(footer).not.toBeInViewport();
      await expect(backToTop(page)).toBeVisible();
    });

    await test.step("at the very end of the page: hidden, and out of the tab order", async () => {
      await scrollTo(page, 1);
      await expect(footer).toBeInViewport();
      await expect(backToTop(page)).toBeHidden();
      // Not only unseen: away from the keyboard and from screen readers.
      await expect(button).toHaveCSS("visibility", "hidden");
      await expect(button).toHaveAttribute("aria-hidden", "true");
      await expect(button).toHaveAttribute("tabindex", "-1");
      // So it can never cover the footer's icons or the theme switch (the
      // user's rule), which are in view here.
      for (const name of [
        "GitHub (opens in a new tab)",
        "LinkedIn (opens in a new tab)",
      ]) {
        await expect(
          footer.getByRole("link", { name, exact: true }),
        ).toBeInViewport();
      }
      await expect(themeSwitch(page)).toBeInViewport();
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
      await expect(backToTop(page)).toBeVisible();
      await expect(button).not.toHaveAttribute("aria-hidden");
      await expect(button).not.toHaveAttribute("tabindex");
    });

    await test.step("a few pixels down, the footer's top edge in the window: gone again", async () => {
      await page.evaluate(() =>
        window.scrollBy({ top: 16, behavior: "instant" }),
      );
      await expect(footer).toBeInViewport();
      await expect(backToTop(page)).toBeHidden();
      await expect(button).toHaveCSS("visibility", "hidden");
    });
  });

  test("in a short window stays hidden while the footer's last line is in view @desktop", async ({
    page,
  }) => {
    // Too short to show the whole footer: only its end fits, the line with
    // the icons and the theme switch, where the button used to find a place
    // of its own.
    await page.setViewportSize({ width: 1280, height: 400 });
    await scrollTo(page, 1);

    const footer = page.getByRole("contentinfo");
    for (const name of [
      "GitHub (opens in a new tab)",
      "LinkedIn (opens in a new tab)",
    ]) {
      await expect(
        footer.getByRole("link", { name, exact: true }),
      ).toBeInViewport();
    }
    await expect(themeSwitch(page)).toBeInViewport();
    await expect(backToTop(page)).toBeHidden();
    // By its label: hidden, the button has no role to find it by.
    const button = page.getByLabel("Back to top", { exact: true });
    await expect(button).toHaveCSS("visibility", "hidden");
  });

  test("takes the button colours of each theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("./");
    await scrollTo(page, 0.5);
    // Light: the dark blue (#162BA2) with a white arrow and ring.
    await expect(backToTop(page)).toHaveCSS(
      "background-color",
      "rgb(22, 43, 162)",
    );
    await expect(backToTop(page)).toHaveCSS("color", "rgb(255, 255, 255)");

    // The theme switch is in the footer, where the button is hidden, so
    // back up the page for another look at it.
    await themeSwitch(page).click();
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    await scrollTo(page, 0.5);
    // Dark: the soft blue (#A9B6FF) with a navy arrow and ring.
    await expect(backToTop(page)).toHaveCSS(
      "background-color",
      "rgb(169, 182, 255)",
    );
    await expect(backToTop(page)).toHaveCSS("color", "rgb(0, 28, 74)");
  });
});
