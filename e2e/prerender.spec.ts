import type { Page } from "@playwright/test";
import { expect, pageErrors, test } from "./fixtures";
import { WHITE, WASABI, PAGE } from "./data/colours";
import type { HomePage } from "./pages/HomePage";

// The homepage's sections. "This site" left it on 2026-12-13 for the
// strategy hub and References for /references/, whose HTML
// e2e/this-site.spec.ts and e2e/references.spec.ts read.
const sections = [
  "How I test",
  "How I use AI",
  "Experience",
  "Skills & learning",
];

// Search engines and AI tools that don't run JavaScript read the page as the
// server sends it; the build writes the whole page into it
// (scripts/prerender.ts).
test.describe("the page without JavaScript", () => {
  test("the HTML from the server holds the content @smoke", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();

    expect(html).toContain("Szymon Rojek");
    expect(html).toContain("I don’t stop at ");
    for (const section of sections) {
      // The raw HTML writes "&" as "&amp;".
      expect(html).toContain(section.replace("&", "&amp;"));
    }
    expect(html).not.toContain("enable JavaScript");
  });

  test.describe(() => {
    test.use({ javaScriptEnabled: false });

    test("still reads in full, styled, with the photo", async ({
      page,
      homePage,
    }) => {
      await homePage.goto();

      await expect(homePage.hero.heading).toHaveAccessibleName(
        "Szymon Rojek, Test Engineer: I don’t stop at green",
      );
      await expect(homePage.hero.heading).toBeVisible();
      // The sections' headings are off screen: names, not labels.
      for (const name of sections) {
        await expect(page.getByRole("heading", { level: 2, name })).toHaveCount(
          1,
        );
      }
      // The page's own styles, not the browser's defaults: an off-white
      // page (#FAF9FA; a bare body has no background at all) and the
      // headline white on the hero's photograph, not the default black
      // (it was the headings' Plum Noir until 2026-12-15, when the band
      // became a picture).
      await expect(homePage.body).toHaveCSS("background-color", PAGE);
      await expect(homePage.hero.heading).toHaveCSS("color", WHITE);

      const photo = homePage.hero.photo;
      await expect(photo).toBeVisible();
      expect(
        await photo.evaluate(
          (image) => (image as HTMLImageElement).naturalWidth > 0,
        ),
      ).toBe(true);
    });
  });
});

// Collects console errors, and every image the page removes while it loads.
const watchLoad = async (page: Page) => {
  const errors = pageErrors(page);
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  await page.addInitScript(() => {
    const removedImages: string[] = [];
    new MutationObserver((records) => {
      for (const { removedNodes } of records) {
        removedNodes.forEach((node) => {
          if (
            node instanceof Element &&
            (node.matches("img") || node.querySelector("img"))
          ) {
            removedImages.push(node.nodeName);
          }
        });
      }
    }).observe(document, { childList: true, subtree: true });
    Object.assign(window, { removedImages });
  });

  return errors;
};

const removedImages = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { removedImages: string[] }).removedImages,
  );

// The cleanup runs once the app has the page (usePrerenderCleanup).
const expectAppInCharge = async (homePage: HomePage) => {
  await expect(homePage.body).not.toHaveAttribute("data-prerendered");
  await expect(homePage.head.prerenderedStyles).toHaveCount(0);
  await expect(homePage.hero.heading).toHaveCount(1);
};

test.describe("the app takes over the static copy", () => {
  test("as it is in the light theme, so the photo is drawn once", async ({
    page,
    homePage,
  }) => {
    const errors = await watchLoad(page);
    await homePage.goto();

    await expectAppInCharge(homePage);
    expect(await removedImages(page)).toEqual([]);
    // Styled by the app's own CSS now, so its class names match the copy's:
    // the footer's button carries the accent it is filled with. It was
    // white until 2026-12-16, when the button took the "Let's talk" fill,
    // and that fill's light-theme olive until 2026-12-17, when the user had
    // it Wasabi in both themes.
    await expect(
      homePage.footer.root.getByRole("button", {
        name: "Copy my email address, sz.rojek@proton.me",
      }),
    ).toHaveCSS("background-color", WASABI);
    expect(errors).toEqual([]);
  });

  // The case study, and with it the address that opened one, left the site
  // with the hub on 2026-12-13: an address like it now draws the homepage,
  // from the build's copy, with nothing opened.
  test("drawn from the copy for an old case-study address", async ({
    page,
    homePage,
  }) => {
    const errors = await watchLoad(page);
    await homePage.goto("/#case-study-homepage");

    await expectAppInCharge(homePage);
    await expect(homePage.hero.heading).toBeVisible();
    expect(errors).toEqual([]);
  });

  test.describe("with a dark OS theme", () => {
    test.use({ colorScheme: "dark" });

    test("drawn anew in the dark theme", async ({ page, homePage }) => {
      const errors = await watchLoad(page);
      await homePage.goto();

      await expectAppInCharge(homePage);
      await expect(homePage.head.html).toHaveAttribute("data-theme", "dark");
      expect(errors).toEqual([]);
    });
  });
});
