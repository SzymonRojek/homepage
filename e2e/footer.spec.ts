import type { Locator } from "@playwright/test";
import { test, expect } from "./fixtures";
import { WASABI, NIGHT } from "./data/colours";

const box = async (locator: Locator) => {
  const found = await locator.boundingBox();
  if (!found) throw new Error("Element has no box");
  return found;
};

// The middle of a box, and how far two of them are from being level. The
// row's parts are of three heights - 32px squares, a 48px disc and a line
// of text 22.39px tall - and the page above them can stand on a fraction of
// a pixel, so two centres that are level to a hundredth of a pixel can
// still round opposite ways: on 2026-12-18 the photograph that opens How I
// use AI took a height of 34vw, 435.2px at 1280, and the copyright's centre
// came out at 4913.4921875 against the disc's 4913.5, which rounded to 4913
// and 4914. Levelness is read within a pixel for that reason, which a real
// misalignment - tens of pixels - never passes.
const centreY = (found: { y: number; height: number }) =>
  found.y + found.height / 2;

const apart = (
  one: { y: number; height: number },
  other: { y: number; height: number },
) => Math.abs(centreY(one) - centreY(other));

// The footer's last row and the letter above it. The row runs: GitHub,
// LinkedIn and the theme switch at one end, the copyright, and a round link
// back to the top at the other, after terraquest.co.uk's sub-footer (the
// user, 2026-12-17). That link is the page's only way back to the top since
// the floating button went the same day.
test.describe("Footer", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("ends on a round link back to the top, in its last row's corner", async ({
    homePage,
  }) => {
    const link = homePage.footer.scrollUp;
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "#top");

    // 48px, the size the reference's own is, over the 44px a finger needs.
    const found = await box(link);
    expect(found.width).toBe(48);
    expect(found.height).toBe(48);

    // It ends on the row's own right edge, which is the content column's.
    const row = await box(homePage.footer.lastRow);
    expect(Math.round(row.x + row.width - (found.x + found.width))).toBe(0);
  });

  test("keeps the icons and that link level at both ends of one line", async ({
    page,
    homePage,
  }) => {
    for (const width of [1280, 992, 768, 390]) {
      await test.step(`${width}px wide`, async () => {
        await page.setViewportSize({ width, height: 900 });
        const row = await box(homePage.footer.lastRow);
        const github = await box(homePage.footer.socialLink("GitHub"));
        const linkedin = await box(homePage.footer.socialLink("LinkedIn"));
        const theme = await box(homePage.footer.themeSwitch);
        const up = await box(homePage.footer.scrollUp);

        // The three squares start on the row's left edge; the link ends on
        // its right one.
        expect(Math.round(github.x - row.x), "the icons start the row").toBe(0);
        expect(
          Math.round(row.x + row.width - (up.x + up.width)),
          "the link ends it",
        ).toBe(0);
        // And all four sit on one line, whatever the screen (the user:
        // level with the arrow at every width).
        for (const [name, part] of [
          ["LinkedIn", linkedin],
          ["the theme switch", theme],
          ["the link back to the top", up],
        ] as const) {
          expect(apart(part, github), name).toBeLessThanOrEqual(1);
        }
      });
    }
  });

  test("puts the copyright between them, and under them centred, on a phone", async ({
    page,
    homePage,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const wide = {
      row: await box(homePage.footer.lastRow),
      theme: await box(homePage.footer.themeSwitch),
      copyright: await box(homePage.footer.copyright),
      up: await box(homePage.footer.scrollUp),
    };
    // On its own line, between the theme switch and the link, and level
    // with both.
    expect(
      apart(wide.copyright, wide.up),
      "the copyright and the link back to the top",
    ).toBeLessThanOrEqual(1);
    expect(wide.copyright.x).toBeGreaterThan(wide.theme.x + wide.theme.width);
    expect(wide.copyright.x + wide.copyright.width).toBeLessThan(wide.up.x);

    await page.setViewportSize({ width: 390, height: 900 });
    const phone = {
      row: await box(homePage.footer.lastRow),
      github: await box(homePage.footer.socialLink("GitHub")),
      copyright: await box(homePage.footer.copyright),
      up: await box(homePage.footer.scrollUp),
    };
    // Under the whole line, and centred on the row rather than against
    // either edge.
    expect(phone.copyright.y).toBeGreaterThan(
      phone.github.y + phone.github.height,
    );
    expect(phone.copyright.y).toBeGreaterThan(phone.up.y + phone.up.height);
    const left = Math.round(phone.copyright.x - phone.row.x);
    const right = Math.round(
      phone.row.x +
        phone.row.width -
        (phone.copyright.x + phone.copyright.width),
    );
    expect(Math.abs(left - right), `${left} left, ${right} right`).toBeLessThan(
      2,
    );
  });

  test("breaks its heading into the same two lines at every width", async ({
    page,
    homePage,
  }) => {
    const heading = homePage.footer.heading;
    const ending = homePage.footer.keptTogether;

    for (const width of [1440, 992, 768, 390]) {
      await test.step(`${width}px wide`, async () => {
        await page.setViewportSize({ width, height: 900 });
        const whole = await box(heading);
        const second = await box(ending);

        // "that users can trust" starts its own line, on the heading's own
        // left edge, below the first.
        expect(Math.round(second.x - whole.x), "its left edge").toBe(0);
        expect(second.y).toBeGreaterThan(whole.y);
        // Two lines and no more: the heading is as tall as the second line
        // ends, and that line is the last.
        expect(
          Math.round(whole.y + whole.height - (second.y + second.height)),
          "nothing under it",
        ).toBeLessThan(2);
      });
    }
  });

  test("keeps the letter in two columns down to 768px, and stacks it on a phone", async ({
    page,
    homePage,
  }) => {
    const heading = homePage.footer.heading;
    const note = homePage.footer.note;

    for (const width of [1280, 992, 768]) {
      await test.step(`${width}px wide: side by side`, async () => {
        await page.setViewportSize({ width, height: 900 });
        const left = await box(heading);
        const right = await box(note);
        expect(right.x).toBeGreaterThan(left.x + left.width);
        expect(Math.abs(Math.round(right.y - left.y))).toBeLessThan(24);
      });
    }

    await test.step("767px and under: one column", async () => {
      await page.setViewportSize({ width: 767, height: 900 });
      const left = await box(heading);
      const right = await box(note);
      expect(right.y).toBeGreaterThan(left.y + left.height);
      expect(Math.round(right.x - left.x)).toBe(0);
    });
  });

  // The heading's ending cannot wrap, and `1fr` cannot shrink below it, so
  // a heading too big for the narrow columns does not overflow: the grid
  // widens its column and takes the room out of the note's. That is the
  // failure to watch for below 992px, where the two are even by design
  // (and 40px type at 768px, tried as an injected bug on 2026-12-17, split
  // them 389 to 283). On a phone, in one column, the same line would push
  // the page sideways instead.
  test("keeps the letter's two columns even, so the heading cannot squeeze the note @desktop", async ({
    page,
    homePage,
  }) => {
    for (const width of [991, 800, 768]) {
      await test.step(`${width}px wide`, async () => {
        await page.setViewportSize({ width, height: 900 });
        const left = await box(homePage.footer.heading);
        const right = await box(homePage.footer.note);
        expect(Math.round(Math.abs(left.width - right.width))).toBeLessThan(2);
      });
    }
  });

  test("never pushes the page sideways on a phone @mobile", async ({
    page,
  }) => {
    for (const width of [390, 320]) {
      await test.step(`${width}px wide`, async () => {
        await page.setViewportSize({ width, height: 900 });
        const sideways = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(sideways).toBe(0);
      });
    }
  });

  // The address button is Wasabi in both themes since 2026-12-17 (the user),
  // as the footer, the navigation and the pages' opening band are: a change
  // of theme leaves it as it was.
  test("wears Wasabi on its address button in both themes", async ({
    page,
    homePage,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await homePage.goto();
    const button = homePage.footer.copyButton;
    await expect(button).toHaveCSS("background-color", WASABI);
    await expect(button).toHaveCSS("color", NIGHT);

    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(button).toHaveCSS("background-color", WASABI);
    await expect(button).toHaveCSS("color", NIGHT);
  });
});
