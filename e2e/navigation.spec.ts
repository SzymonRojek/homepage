import type { Page } from "@playwright/test";
import { test, expect } from "./fixtures";

// Up to tabletVerticalMax (991px) the section links sit behind the menu
// button; an iPad on its side is wider and has them in the bar.
const sectionLink = async (page: Page, name: string) => {
  if (page.viewportSize()!.width <= 991) {
    await page.getByRole("button", { name: "Menu" }).click();
  }
  return page
    .getByRole("navigation", { name: "Sections" })
    .getByRole("link", { name });
};

// My name in the top bar, which goes back to the top.
const wordmark = (page: Page) =>
  page.getByRole("link", { name: /^Szymon Rojek/ });

// The top bar is a strip across the window with no role of its own, so it is
// found from the wordmark in it: the content column around the wordmark,
// then the strip itself, which carries the fill, the shadow and the slide.
const topBar = (page: Page) => wordmark(page).locator("..").locator("..");

// Where the strip ends in the window. Hidden, nothing of it may be left in
// sight, so its bottom edge is at the window's top edge or above it.
const barBottom = async (page: Page) => {
  const strip = (await topBar(page).boundingBox())!;
  return strip.y + strip.height;
};

// Scrolls in small steps, as a wheel or a finger does (one big step counts
// as a jump, after which the top bar stays in sight). Each step is instant,
// as a wheel's is: the page's smooth scrolling applies only to scrolls from
// script, and in Safari the steps were still gliding when the test went on.
const scrollBy = async (page: Page, distance: number) => {
  const steps = Math.ceil(Math.abs(distance) / 100);
  for (let step = 0; step < steps; step++) {
    await page.evaluate(
      (dy) => window.scrollBy({ top: dy, behavior: "instant" }),
      distance / steps,
    );
    // eslint-disable-next-line playwright/no-wait-for-timeout -- paces the simulated scroll, so the page sees separate steps as a finger would send them
    await page.waitForTimeout(30);
  }
};

test.describe("Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("the top bar links to each section @smoke", async ({ page }) => {
    for (const [link, section] of [
      ["Projects", "Projects"],
      ["Experience", "Experience"],
      ["Skills", "Skills & learning"],
      ["References", "References"],
      ["How I test", "How I test"],
      ["AI", "How I use AI"],
    ]) {
      await test.step(link, async () => {
        await (await sectionLink(page, link)).click();
        // The section itself is checked: it starts just under the top bar,
        // which stays in sight after a link. The section's heading lands
        // 16px under the bar (scroll-padding-top, and a pixel for the
        // heading's own margin), and the space the section opens with lies
        // above the heading, so the section's top edge is never further
        // under the bar than that, however tall the bar is (144px from
        // 992px, 80px up to it).
        const region = page.getByRole("region", { name: section });
        await expect(region).toBeInViewport();
        await expect
          .poll(async () => Math.round((await region.boundingBox())!.y))
          .toBeGreaterThanOrEqual(0);
        await expect
          .poll(async () => {
            const top = (await region.boundingBox())!.y;
            return Math.round(top - (await barBottom(page)));
          })
          .toBeLessThanOrEqual(18);
      });
    }
  });

  test("the contact button scrolls to the contact card", async ({ page }) => {
    await (await sectionLink(page, "Let’s talk")).click();

    await expect(page).toHaveURL(/#contact$/);
    await expect(
      page.getByRole("button", {
        name: "Copy my email address, sz.rojek@proton.me",
      }),
    ).toBeInViewport();
  });

  test("an old #contact link lands above the footer's heading", async ({
    page,
  }) => {
    // Nothing on the page links to #contact any more, but a shared link
    // still can. The jump must not scroll the footer itself, which would cut
    // off the space above its heading (24px on a phone, 40px on a desktop;
    // it was 0 when the footer scrolled).
    await page.goto("./#contact");

    const footer = page.getByRole("contentinfo");
    await expect(footer).toBeVisible();
    expect(await footer.evaluate((element) => element.scrollTop)).toBe(0);
    const heading = page.getByRole("heading", {
      name: "Let’s ship something that users can trust",
    });
    expect((await heading.boundingBox())!.y).toBeGreaterThan(
      (await footer.boundingBox())!.y + 20,
    );
  });

  test("the top bar shows nothing of itself at the top of the page, takes its fill and goes with scrolling down, and returns raised on scroll up", async ({
    page,
  }) => {
    const bar = topBar(page);
    // From 992px the strip is 144px tall and has no fill at the top of the
    // page; raised, it is white (#FFFFFF), a little see-through.
    const wide = {
      height: 144,
      atTop: "rgba(0, 0, 0, 0)",
      raised: "rgba(255, 255, 255, 0.94)",
    };
    // Up to 991px it is one row of 80px, with no fill at the top either, so
    // the hero's grid runs on behind it (the user, 2026-12-02; it was
    // filled from the start until then), and solid white once filled.
    const narrow = {
      height: 80,
      atTop: "rgba(0, 0, 0, 0)",
      raised: "rgb(255, 255, 255)",
    };
    // eslint-disable-next-line playwright/no-conditional-in-test -- the strip differs by project: one row of 80px, solid once filled, up to tabletVerticalMax (991px), 144px and a little see-through once filled above it
    const strip = page.viewportSize()!.width <= 991 ? narrow : wide;

    await test.step("at the top: across the window, over the hero, with no shadow", async () => {
      const content = await page.evaluate(
        () => document.documentElement.clientWidth,
      );
      await expect
        .poll(async () => {
          const { x, y, width, height } = (await bar.boundingBox())!;
          return [x, y, width, height].map(Math.round);
        })
        .toEqual([0, 0, content, strip.height]);
      expect((await page.getByRole("banner").boundingBox())?.y).toBe(0);
      await expect(bar).toHaveCSS("background-color", strip.atTop);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });

    await test.step("scrolling down, still over the hero: all of it out of sight, filled as it goes", async () => {
      await scrollBy(page, 200);
      await expect(bar).not.toBeInViewport();
      // Nothing of the strip is left in the window.
      await expect.poll(() => barBottom(page)).toBeLessThanOrEqual(0);
      // It has no fill only where it started: it took its fill with the
      // first step down, so it never crossed the hero's text bare.
      await expect(bar).toHaveCSS("background-color", strip.raised);
    });

    await test.step("further down: still out of sight", async () => {
      await scrollBy(page, 1500);
      await expect(bar).not.toBeInViewport();
      await expect.poll(() => barBottom(page)).toBeLessThanOrEqual(0);
    });

    await test.step("a slight move up: still out of sight", async () => {
      await scrollBy(page, -10);
      // Longer than the bar's slide, so it would have come back by now.
      // eslint-disable-next-line playwright/no-wait-for-timeout -- a dwell longer than the bar's 0.3s slide: the assertion is that it has not come back
      await page.waitForTimeout(500);
      await expect(bar).not.toBeInViewport();
      expect(await barBottom(page)).toBeLessThanOrEqual(0);
    });

    await test.step("scrolling up: back, raised", async () => {
      await scrollBy(page, -300);
      await expect(bar).toBeInViewport();
      await expect
        .poll(async () => Math.round((await bar.boundingBox())!.y))
        .toBe(0);
      await expect(bar).toHaveCSS("background-color", strip.raised);
      await expect(bar).not.toHaveCSS("box-shadow", "none");
    });

    await test.step("a little short of the top: still filled, over the hero's first lines", async () => {
      await page.evaluate(() =>
        window.scrollTo({ top: 30, behavior: "instant" }),
      );

      await expect(bar).toBeInViewport();
      await expect(bar).toHaveCSS("background-color", strip.raised);
      await expect(bar).not.toHaveCSS("box-shadow", "none");
    });

    await test.step("back where it started: the shadow and the fill go", async () => {
      await page.evaluate(() =>
        window.scrollTo({ top: 0, behavior: "instant" }),
      );

      await expect(bar).toHaveCSS("background-color", strip.atTop);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });
  });

  test("the top bar stays in sight after each section link, for the next one @desktop", async ({
    page,
  }) => {
    const bar = topBar(page);
    const nav = page.getByRole("navigation", { name: "Sections" });

    // The links scroll smoothly, in steps that would otherwise read as
    // scrolling down and hide the bar.
    for (const name of ["Projects", "Experience", "References"]) {
      await nav.getByRole("link", { name }).click();
      await expect(page).toHaveURL(new RegExp(`#${name.toLowerCase()}$`));
      // eslint-disable-next-line playwright/no-wait-for-timeout -- waits for the link's smooth scroll to settle; replace with a poll on scrollY (audit step 5)
      await page.waitForTimeout(800);
      await expect(bar).toBeInViewport();
    }
    // Once the link's scroll has settled, an ordinary scroll down still
    // hides it.
    await expect
      .poll(async () => {
        const before = await page.evaluate(() => window.scrollY);
        // eslint-disable-next-line playwright/no-wait-for-timeout -- measures scrollY over a window, to prove the scroll has stopped
        await page.waitForTimeout(500);
        return (await page.evaluate(() => window.scrollY)) - before;
      })
      .toBe(0);
    for (let step = 0; step < 6; step++) {
      await page.mouse.wheel(0, 100);
      // eslint-disable-next-line playwright/no-wait-for-timeout -- paces the wheel steps, as a real wheel sends them
      await page.waitForTimeout(40);
    }
    await expect(bar).not.toBeInViewport();
    await expect.poll(() => barBottom(page)).toBeLessThanOrEqual(0);
  });

  test("after a jump down the page the top bar is solid at once, never mid-fade @desktop", async ({
    page,
  }) => {
    // Watch every frame from the click, made at the top of the page where
    // the bar is bare: the first colour after that must already be the final
    // white (#FFFFFF at 94%). A fade would show the bar half filled first,
    // over the sections the jump lands on.
    const firstChange = topBar(page).evaluate(
      (el) =>
        new Promise<string>((resolve) => {
          const start = getComputedStyle(el).backgroundColor;
          const frame = () => {
            const now = getComputedStyle(el).backgroundColor;
            if (now !== start) resolve(now);
            else requestAnimationFrame(frame);
          };
          requestAnimationFrame(frame);
        }),
    );
    await page
      .getByRole("navigation", { name: "Sections" })
      .getByRole("link", { name: "Experience" })
      .click();
    expect(await firstChange).toBe("rgba(255, 255, 255, 0.94)");
  });

  test("coming back over the hero, the top bar fills smoothly @desktop", async ({
    page,
  }) => {
    const bar = topBar(page);

    // Down a little, then back up, still over the hero. It took its fill
    // with the first step down, while it slid away; over the hero that fill
    // may fade (a jump fills it at once, see above).
    await scrollBy(page, 300);
    await scrollBy(page, -100);
    await expect(bar).toHaveCSS(
      "background-color",
      "rgba(255, 255, 255, 0.94)",
    );
    expect(
      await bar.evaluate((el) => getComputedStyle(el).transitionProperty),
    ).toContain("background-color");
  });

  test("on a phone the links sit behind a menu @mobile", async ({ page }) => {
    const menu = page.getByRole("button", { name: "Menu" });
    const projects = page
      .getByRole("navigation", { name: "Sections" })
      .getByRole("link", { name: "Projects" });

    await test.step("closed: no links, no sideways scroll", async () => {
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(projects).toBeHidden();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    await test.step("Let’s talk is hidden until it opens, in a panel across the window under the bar", async () => {
      const nav = page.getByRole("navigation", { name: "Sections" });
      await expect(nav.getByRole("link", { name: "Let’s talk" })).toBeHidden();

      await menu.click();
      await expect(nav.getByRole("link", { name: "Let’s talk" })).toBeVisible();
      // The panel is the navigation itself: from one edge of the window to
      // the other, right under the bar's 80px row, in the bar's own white
      // (#FFFFFF), once it has slid into place.
      const content = await page.evaluate(
        () => document.documentElement.clientWidth,
      );
      await expect
        .poll(async () => {
          const { x, y, width } = (await nav.boundingBox())!;
          return [x, y, width].map(Math.round);
        })
        .toEqual([0, 80, content]);
      await expect(nav).toHaveCSS("background-color", "rgb(255, 255, 255)");
      // The theme switch is in the footer, not the menu.
      await expect(nav.getByRole("button", { name: "Dark mode" })).toHaveCount(
        0,
      );
      await page.keyboard.press("Escape");
    });

    await test.step("opens, then closes after a link is chosen", async () => {
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await expect(projects).toBeVisible();

      await projects.click();
      await expect(projects).toBeHidden();
      // The section's big line, its first line on screen.
      await expect(
        page.getByText("Built in my own time", { exact: true }),
      ).toBeInViewport();
    });

    await test.step("Escape closes it and returns focus", async () => {
      await menu.click();
      await page.keyboard.press("Escape");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(menu).toBeFocused();
    });
  });

  test("on a desktop the six links sit in the bar under “Let’s talk”, bare or raised @desktop", async ({
    page,
  }) => {
    const bar = topBar(page);
    const nav = page.getByRole("navigation", { name: "Sections" });
    const contact = nav.getByRole("link", { name: "Let’s talk" });
    const first = nav.getByRole("link", { name: "How I test" });
    const last = nav.getByRole("link", { name: "References" });

    await expect(page.getByRole("button", { name: "Menu" })).toBeHidden();
    await expect(last).toBeVisible();
    await expect(nav.getByRole("listitem")).toHaveCount(6);
    // 18px semibold, as the reference page's menu, beside the wordmark: a
    // drawing 76px tall, which is two lines of 40px letters and the j's tail.
    await expect(last).toHaveCSS("font-size", "18px");
    await expect(last).toHaveCSS("font-weight", "600");
    await expect(wordmark(page)).toHaveCSS("height", "76px");

    const content = await page.evaluate(
      () => document.documentElement.clientWidth,
    );
    // The content's edge, as far in from the window's as the wordmark
    // starts on the left (the layout spec checks that one against the
    // gutters): half of what the page's width leaves beside the 1160px of
    // content, which takes in 12px of centring and the 48px gutter. 60px
    // in Chrome's 1280px; 55px in Safari, whose scrollbar takes 10px of the
    // page's width (the Safari workflow, 2026-12-02).
    const edge = Math.round((await wordmark(page).boundingBox())!.x);
    expect(edge).toBe(Math.round((content - 1160) / 2));
    // Measured against the strip's own edges, so it holds while the strip
    // slides back into the window.
    const layout = async () => {
      const strip = (await bar.boundingBox())!;
      const button = (await contact.boundingBox())!;
      const start = (await first.boundingBox())!;
      const end = (await last.boundingBox())!;
      return {
        barHeight: Math.round(strip.height),
        contactHeight: Math.round(button.height),
        contactStartsInTheBar: button.y >= strip.y,
        linksEndInTheBar: end.y + end.height <= strip.y + strip.height,
        contactToLinks: Math.round(end.y - (button.y + button.height)),
        linksOffOneRow: Math.round(Math.abs(end.y - start.y)),
        contactToEdge: Math.round(content - (button.x + button.width)),
        linksToEdge: Math.round(content - (end.x + end.width)),
      };
    };
    // A strip of 144px: “Let’s talk”, 50px tall, 24px over one row of links,
    // both ending on the content's right edge, as far in as the wordmark
    // starts on the left.
    const expected = {
      barHeight: 144,
      contactHeight: 50,
      contactStartsInTheBar: true,
      linksEndInTheBar: true,
      contactToLinks: 24,
      linksOffOneRow: 0,
      contactToEdge: edge,
      linksToEdge: edge,
    };

    await expect.poll(layout).toEqual(expected);
    await expect(bar).toHaveCSS("box-shadow", "none");
    // Down, then back up: the strip returns raised, with the same contents
    // in the same places.
    await scrollBy(page, 300);
    await scrollBy(page, -100);
    await expect(bar).not.toHaveCSS("box-shadow", "none");
    await expect.poll(layout).toEqual(expected);
  });

  test("“Let’s talk” is the bar's olive button, Plum Noir with white words under the pointer @desktop", async ({
    page,
  }) => {
    const contact = page
      .getByRole("navigation", { name: "Sections" })
      .getByRole("link", { name: "Let’s talk" });

    // The olive (#4D6B14) with white words, and the buttons' 8px corners.
    await expect(contact).toHaveCSS("background-color", "rgb(77, 107, 20)");
    await expect(contact).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(contact).toHaveCSS("border-top-left-radius", "8px");
    await contact.hover();
    // The headings' Plum Noir (#1E1218) with white words, once the fade ends.
    await expect(contact).toHaveCSS("background-color", "rgb(30, 18, 24)");
    await expect(contact).toHaveCSS("color", "rgb(255, 255, 255)");
  });

  test("a link under the pointer turns to the link colour, with no background or line @desktop", async ({
    page,
  }) => {
    const link = page
      .getByRole("navigation", { name: "Sections" })
      .getByRole("link", { name: "Projects" });
    const look = () =>
      link.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          color: style.color,
          background: style.backgroundColor,
          line: style.textDecorationLine,
        };
      });

    // At rest the headings' Plum Noir (#1E1218), on the bare bar at the top
    // of the page and on the filled one alike.
    expect(await look()).toMatchObject({ color: "rgb(30, 18, 24)" });
    await link.hover();
    // The links' olive (#4D6B14) under the pointer, once the fade ends.
    await expect
      .poll(async () => (await look()).color)
      .toBe("rgb(77, 107, 20)");
    // No pill behind the link and no line under it: both were dropped.
    expect(await look()).toMatchObject({
      background: "rgba(0, 0, 0, 0)",
      line: "none",
    });
  });

  test("the menu button is a plum square with white lines, darker under the pointer @mobile", async ({
    page,
  }) => {
    const menu = page.getByRole("button", { name: "Menu" });
    const lineColour = () =>
      menu.evaluate((button) => {
        const line = button.querySelector("span > span")!;
        return getComputedStyle(line).backgroundColor;
      });

    // 48px, more than a finger's width, with the buttons' 8px corners, in
    // the muted plum (#574850).
    await expect
      .poll(async () => {
        const { width, height } = (await menu.boundingBox())!;
        return [width, height].map(Math.round);
      })
      .toEqual([48, 48]);
    await expect(menu).toHaveCSS("border-top-left-radius", "8px");
    await expect(menu).toHaveCSS("background-color", "rgb(87, 72, 80)");
    // Its three lines are drawn in its text colour, white.
    await expect(menu).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect.poll(lineColour).toBe("rgb(255, 255, 255)");
    await menu.hover();
    // Plum Noir (#1E1218) under the pointer, once the fade ends.
    await expect(menu).toHaveCSS("background-color", "rgb(30, 18, 24)");
  });

  test("a reload keeps the place, without scrolling by itself", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Case study" }).first().click();
    await expect(
      page.getByRole("region", { name: "Projects" }).getByRole("article"),
    ).toBeInViewport();
    // Wait until the smooth scroll to the case study has settled.
    await expect
      .poll(async () => {
        const first = await page.evaluate(() => window.scrollY);
        // eslint-disable-next-line playwright/no-wait-for-timeout -- measures scrollY over a window, to prove the scroll has stopped
        await page.waitForTimeout(200);
        return (await page.evaluate(() => window.scrollY)) - first;
      })
      .toBe(0);
    const place = await page.evaluate(() => Math.round(window.scrollY));

    // Record the position on every frame of the reload.
    await page.addInitScript(() => {
      const frames: number[] = [];
      Object.assign(window, { scrollFrames: frames });
      const record = () => {
        frames.push(Math.round(window.scrollY));
        requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
    });
    await page.reload();
    await expect(
      page.getByRole("region", { name: "Projects" }).getByRole("article"),
    ).toBeVisible();
    // eslint-disable-next-line playwright/no-wait-for-timeout -- collects the page's scroll frames over a window, to prove nothing jumped after the reload
    await page.waitForTimeout(500);

    const frames = await page.evaluate(
      () => (window as unknown as { scrollFrames: number[] }).scrollFrames,
    );
    // No animation: the page jumps from the top (before the first paint) to
    // the saved place, never through the page in between. Small moves near it are
    // allowed: as each font arrives (one family, a file per weight), Chrome's
    // scroll anchoring shifts the position so the same content stays in view,
    // sometimes in the same frame as the jump.
    const positions = [...new Set(frames)].filter((y) => y !== 0);
    const seen = `saved place ${place}, positions ${positions.join(", ")}`;
    expect(positions.length, seen).toBeGreaterThan(0);
    for (const y of positions) {
      expect(Math.abs(y - place), seen).toBeLessThan(200);
    }
  });

  test("a reload below the top never shows the top bar, until a scroll up (#25)", async ({
    page,
  }) => {
    const bar = topBar(page);
    await scrollBy(page, 1500);
    await expect(bar).not.toBeInViewport();
    const place = await page.evaluate(() => Math.round(window.scrollY));

    // Record, on every frame of the reload, whether the visitor can see the
    // bar: the page is shown and any of the strip is in the window.
    await page.addInitScript(() => {
      const frames: { y: number; seen: boolean }[] = [];
      Object.assign(window, { barFrames: frames });
      const record = () => {
        // The strip is two steps up from the wordmark, as in topBar above.
        const wordmark = document.querySelector('a[href="#top"]');
        const strip =
          wordmark?.parentElement?.parentElement?.getBoundingClientRect();
        const shown =
          document.body !== null &&
          getComputedStyle(document.body).visibility === "visible";
        frames.push({
          y: Math.round(window.scrollY),
          seen: shown && strip !== undefined && strip.bottom > 0,
        });
        requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
    });
    await page.reload();
    // Within a few lines: scroll anchoring may move it as the fonts arrive.
    await expect
      .poll(() => page.evaluate(() => Math.round(window.scrollY)))
      .toBeGreaterThan(place - 200);
    // eslint-disable-next-line playwright/no-wait-for-timeout -- collects the page's scroll frames over a window, to prove nothing jumped after the reload
    await page.waitForTimeout(500);

    const frames = await page.evaluate(
      () =>
        (window as unknown as { barFrames: { y: number; seen: boolean }[] })
          .barFrames,
    );
    expect(frames.length).toBeGreaterThan(0);
    expect(
      frames.filter(({ seen }) => seen),
      "frames with the top bar in sight",
    ).toEqual([]);

    await scrollBy(page, -300);
    await expect(bar).toBeInViewport();
  });

  test("a reload at the top stays at the top, even when the browser skips pagehide (#26)", async ({
    page,
  }) => {
    // A reload part way down leaves that place saved.
    await scrollBy(page, 1500);
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => Math.round(window.scrollY)))
      .toBeGreaterThan(1000);

    // From here nothing this page saves on pagehide is kept, as on an iPhone
    // that skips it (window.event is the event being handled).
    await page.evaluate(() => {
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (window.event?.type !== "pagehide") {
          setItem.call(this, key, value);
        }
      };
    });
    await scrollBy(page, -2000);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    // eslint-disable-next-line playwright/no-wait-for-timeout -- lets the scroll position be saved before the reload
    await page.waitForTimeout(300);
    await page.reload();
    // eslint-disable-next-line playwright/no-wait-for-timeout -- lets the restore run; replace with a poll on the bar's state (audit step 5)
    await page.waitForTimeout(800);

    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(topBar(page)).toBeInViewport();
  });

  test("keyboard users can skip straight to the content", async ({
    page,
    browserName,
  }) => {
    const skip = page.getByRole("link", { name: "Skip to content" });
    // The page renders with JavaScript; a Tab pressed earlier has nothing to focus.
    await expect(skip).toBeAttached();

    // Safari's Tab skips links unless "Press Tab to highlight each item" is
    // on in its settings; Option+Tab reaches them.
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    await page.keyboard.press("Enter");

    await expect(page.getByRole("main")).toBeFocused();
  });
});

test.describe("Navigation in the dark theme", () => {
  test.use({ colorScheme: "dark" });

  test("the raised top bar is the card colour, which no band under it takes @desktop", async ({
    page,
  }) => {
    await page.goto("./");
    const bar = topBar(page);
    // Down, then a little back up: the bar returns, raised.
    await scrollBy(page, 800);
    await scrollBy(page, -150);

    // The card colour (#2E2029), a little see-through, with the theme's
    // near-white words (#F7F4F6).
    await expect(bar).toHaveCSS("background-color", "rgba(46, 32, 41, 0.94)");
    await expect(bar).toHaveCSS("color", "rgb(247, 244, 246)");
    // The strongest band it floats over is How I use AI, #2B1C25 in this
    // theme: a different colour, so the bar stands out.
    await expect(page.getByRole("region", { name: "How I use AI" })).toHaveCSS(
      "background-color",
      "rgb(43, 28, 37)",
    );
  });

  test("“Let’s talk” turns white with black words under the pointer, where Plum Noir would vanish @desktop", async ({
    page,
  }) => {
    await page.goto("./");
    const hire = page
      .getByRole("navigation", { name: "Sections" })
      .getByRole("link", { name: "Let’s talk" });

    // The accent at rest: Wasabi here, where the light theme has the olive.
    await expect(hire).toHaveCSS("background-color", "rgb(217, 228, 54)");
    await hire.hover();
    // White (#FFFFFF) with black words, the footer button's resting look,
    // once the 0.3 s fade ends: the light theme's Plum Noir would vanish on
    // this theme's dark header.
    await expect(hire).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(hire).toHaveCSS("color", "rgb(0, 0, 0)");
  });

  test("up to tablets the top bar lets the hero's grid show at the top, and is the card colour once filled, solid @mobile", async ({
    page,
  }) => {
    await page.goto("./");
    const bar = topBar(page);

    // At the top of the page it shows nothing of itself: the hero's band,
    // which starts under it, runs on behind the wordmark and the menu button
    // with its grid (the user, 2026-12-02). Near-white words, no shadow.
    await expect(bar).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(bar).toHaveCSS("color", "rgb(247, 244, 246)");
    await expect(bar).toHaveCSS("box-shadow", "none");
    await expect
      .poll(() =>
        page.getByRole("banner").evaluate((header) => {
          const band = header.firstElementChild!;
          return {
            top: Math.round(band.getBoundingClientRect().top),
            grid: getComputedStyle(band).backgroundImage.startsWith(
              "linear-gradient(",
            ),
          };
        }),
      )
      .toEqual({ top: 0, grid: true });
    // Down, then a little back up: it returns filled (#2E2029), solid, with
    // its shadow.
    await scrollBy(page, 800);
    await scrollBy(page, -150);
    await expect(bar).toBeInViewport();
    await expect(bar).not.toHaveCSS("box-shadow", "none");
    await expect(bar).toHaveCSS("background-color", "rgb(46, 32, 41)");
  });
});

// Windows high contrast (and any other forced-colours mode) replaces the
// page's colours with the system palette: an author's colour is overridden,
// so the three lines drawn with currentColor went the colour of the button
// behind them and the menu button looked empty.
test.describe("Navigation in forced colours", () => {
  test.use({ forcedColors: "active" });

  test("the menu button's lines stay visible @mobile", async ({ page }) => {
    await page.goto("./");
    const menu = page.getByRole("button", { name: "Menu" });

    const colours = await menu.evaluate((button) => {
      const line = button.querySelector("span > span");

      return {
        line: getComputedStyle(line!).backgroundColor,
        text: getComputedStyle(button).color,
        behind: getComputedStyle(button).backgroundColor,
      };
    });

    // The system's own text colour, whichever palette the visitor has, and
    // never the colour it sits on.
    expect(colours.line).toBe(colours.text);
    expect(colours.line).not.toBe(colours.behind);
  });
});
