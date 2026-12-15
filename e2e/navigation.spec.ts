import { test, expect } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  PLUM_NOIR,
  INK_MUTED,
  OLIVE,
  WASABI,
  NIGHT_CARD,
  NIGHT_AI,
  NIGHT_TEXT,
} from "./data/colours";

test.describe("Navigation", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  // "References" and "Test strategy" are not here: since 2026-12-13 they
  // stand in the bar's second group and lead off the homepage, to pages of
  // their own, rather than to a section of it (the tests further down).
  test("the top bar links to each section @smoke", async ({ homePage }) => {
    for (const [link, section] of [
      ["Experience", "Experience"],
      ["Skills", "Skills & learning"],
      ["How I test", "How I test"],
      ["AI", "How I use AI"],
    ]) {
      await test.step(link, async () => {
        await (await homePage.topBar.sectionLink(link)).click();
        // The section itself is checked: it starts just under the top bar,
        // which stays in sight after a link. The section's heading lands
        // 16px under the bar (scroll-padding-top, and a pixel for the
        // heading's own margin), and the space the section opens with lies
        // above the heading, so the section's top edge is never further
        // under the bar than that, however tall the bar is (144px from
        // 992px, 80px up to it).
        const region = homePage.section(section);
        await expect(region).toBeInViewport();
        await expect
          .poll(async () => Math.round((await region.boundingBox())!.y))
          .toBeGreaterThanOrEqual(0);
        await expect
          .poll(async () => {
            const top = (await region.boundingBox())!.y;
            return Math.round(top - (await homePage.topBar.bottom()));
          })
          .toBeLessThanOrEqual(18);
      });
    }
  });

  // The bar's second group (2026-12-13): the two links that load a page of
  // their own, parted from the four that scroll within the homepage by a
  // wider gap and a hairline in it.
  test("References leads to its own page, parted from the section links @desktop", async ({
    page,
    homePage,
  }) => {
    const references = homePage.topBar.link("References");
    const gap = async (before: string, after: string) => {
      const left = (await homePage.topBar.link(before).boundingBox())!;
      const right = (await homePage.topBar.link(after).boundingBox())!;
      return Math.round(right.x - (left.x + left.width));
    };

    // The hairline stands in the gap: it is drawn on the item, so it is
    // read from the pseudo-element.
    const parting = await references
      .locator("..")
      .evaluate((item) => getComputedStyle(item, "::before").width);
    expect(parting).toBe("1px");
    // Wider than the gap between two of the four.
    expect(await gap("Skills", "References")).toBeGreaterThan(
      await gap("Experience", "Skills"),
    );

    await references.click();

    await expect(page).toHaveURL(/\/references\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "colleagues",
    );
  });

  test("the contact button scrolls to the contact card", async ({
    page,
    homePage,
  }) => {
    await (await homePage.topBar.sectionLink("Let’s talk")).click();

    await expect(page).toHaveURL(/#contact$/);
    await expect(homePage.footer.copyButton).toBeInViewport();
  });

  test("an old #contact link lands above the footer's heading", async ({
    homePage,
  }) => {
    // Nothing on the page links to #contact any more, but a shared link
    // still can. The jump must not scroll the footer itself, which would cut
    // off the space above its heading (24px on a phone, 40px on a desktop;
    // it was 0 when the footer scrolled).
    await homePage.goto("./#contact");

    const footer = homePage.footer.root;
    await expect(footer).toBeVisible();
    expect(await footer.evaluate((element) => element.scrollTop)).toBe(0);
    const heading = homePage.footer.heading;
    expect((await heading.boundingBox())!.y).toBeGreaterThan(
      (await footer.boundingBox())!.y + 20,
    );
  });

  test("the top bar shows nothing of itself at the top of the page, takes its fill and goes with scrolling down, and returns raised on scroll up", async ({
    page,
    homePage,
  }) => {
    const bar = homePage.topBar.strip;
    // From 992px the strip is 144px tall and has no fill at the top of the
    // page; raised, it is white (#FFFFFF), a little see-through.
    const wide = {
      height: 144,
      atTop: TRANSPARENT,
      raised: "rgba(255, 255, 255, 0.94)",
    };
    // Up to 991px it is one row of 80px, with no fill at the top either, so
    // the hero's grid runs on behind it (the user, 2026-12-02; it was
    // filled from the start until then), and solid white once filled.
    const narrow = {
      height: 80,
      atTop: TRANSPARENT,
      raised: WHITE,
    };
    // eslint-disable-next-line playwright/no-conditional-in-test -- the strip differs by project: one row of 80px, solid once filled, up to tabletVerticalMax (991px), 144px and a little see-through once filled above it
    const strip = page.viewportSize()!.width <= 991 ? narrow : wide;

    await test.step("at the top: across the window, over the hero, with no shadow", async () => {
      const content = await homePage.contentWidth();
      await expect
        .poll(async () => {
          const { x, y, width, height } = (await bar.boundingBox())!;
          return [x, y, width, height].map(Math.round);
        })
        .toEqual([0, 0, content, strip.height]);
      expect((await homePage.hero.root.boundingBox())?.y).toBe(0);
      await expect(bar).toHaveCSS("background-color", strip.atTop);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });

    await test.step("scrolling down, still over the hero: all of it out of sight, filled as it goes", async () => {
      await homePage.scrollInSteps(200);
      await expect(bar).not.toBeInViewport();
      // Nothing of the strip is left in the window.
      await expect.poll(() => homePage.topBar.bottom()).toBeLessThanOrEqual(0);
      // It has no fill only where it started: it took its fill with the
      // first step down, so it never crossed the hero's text bare.
      await expect(bar).toHaveCSS("background-color", strip.raised);
    });

    await test.step("further down: still out of sight", async () => {
      await homePage.scrollInSteps(1500);
      await expect(bar).not.toBeInViewport();
      await expect.poll(() => homePage.topBar.bottom()).toBeLessThanOrEqual(0);
    });

    await test.step("a slight move up: still out of sight", async () => {
      await homePage.scrollInSteps(-10);
      // Longer than the bar's slide, so it would have come back by now.
      // eslint-disable-next-line playwright/no-wait-for-timeout -- a dwell longer than the bar's 0.3s slide: the assertion is that it has not come back
      await page.waitForTimeout(500);
      await expect(bar).not.toBeInViewport();
      expect(await homePage.topBar.bottom()).toBeLessThanOrEqual(0);
    });

    await test.step("scrolling up: back, raised", async () => {
      await homePage.scrollInSteps(-300);
      await expect(bar).toBeInViewport();
      await expect
        .poll(async () => Math.round((await bar.boundingBox())!.y))
        .toBe(0);
      await expect(bar).toHaveCSS("background-color", strip.raised);
      await expect(bar).not.toHaveCSS("box-shadow", "none");
    });

    await test.step("a little short of the top: still filled, over the hero's first lines", async () => {
      await homePage.jumpToY(30);

      await expect(bar).toBeInViewport();
      await expect(bar).toHaveCSS("background-color", strip.raised);
      await expect(bar).not.toHaveCSS("box-shadow", "none");
    });

    await test.step("back where it started: the shadow and the fill go", async () => {
      await homePage.jumpToY(0);

      await expect(bar).toHaveCSS("background-color", strip.atTop);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });
  });

  test("the top bar stays in sight after each section link, for the next one @desktop", async ({
    page,
    homePage,
  }) => {
    const bar = homePage.topBar.strip;

    // The links scroll smoothly, in steps that would otherwise read as
    // scrolling down and hide the bar.
    for (const [name, hash] of [
      ["How I test", "how-i-test"],
      ["Experience", "experience"],
      ["Skills", "skills"],
    ]) {
      await homePage.topBar.link(name).click();
      await expect(page).toHaveURL(new RegExp(`#${hash}$`));
      // eslint-disable-next-line playwright/no-wait-for-timeout -- waits for the link's smooth scroll to settle; replace with a poll on scrollY (audit step 5)
      await page.waitForTimeout(800);
      await expect(bar).toBeInViewport();
    }
    // Once the link's scroll has settled, an ordinary scroll down still
    // hides it.
    await expect
      .poll(async () => {
        const before = await homePage.scrollY();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- measures scrollY over a window, to prove the scroll has stopped
        await page.waitForTimeout(500);
        return (await homePage.scrollY()) - before;
      })
      .toBe(0);
    for (let step = 0; step < 6; step++) {
      await page.mouse.wheel(0, 100);
      // eslint-disable-next-line playwright/no-wait-for-timeout -- paces the wheel steps, as a real wheel sends them
      await page.waitForTimeout(40);
    }
    await expect(bar).not.toBeInViewport();
    await expect.poll(() => homePage.topBar.bottom()).toBeLessThanOrEqual(0);
  });

  test("after a jump down the page the top bar is solid at once, never mid-fade @desktop", async ({
    homePage,
  }) => {
    // Watch every frame from the click, made at the top of the page where
    // the bar is bare: the first colour after that must already be the final
    // white (#FFFFFF at 94%). A fade would show the bar half filled first,
    // over the sections the jump lands on.
    const firstChange = homePage.topBar.strip.evaluate(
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
    await homePage.topBar.link("Experience").click();
    expect(await firstChange).toBe("rgba(255, 255, 255, 0.94)");
  });

  test("coming back over the hero, the top bar fills smoothly @desktop", async ({
    homePage,
  }) => {
    const bar = homePage.topBar.strip;

    // Down a little, then back up, still over the hero. It took its fill
    // with the first step down, while it slid away; over the hero that fill
    // may fade (a jump fills it at once, see above).
    await homePage.scrollInSteps(300);
    await homePage.scrollInSteps(-100);
    await expect(bar).toHaveCSS(
      "background-color",
      "rgba(255, 255, 255, 0.94)",
    );
    expect(
      await bar.evaluate((el) => getComputedStyle(el).transitionProperty),
    ).toContain("background-color");
  });

  test("on a phone the links sit behind a menu @mobile", async ({
    page,
    homePage,
  }) => {
    const menu = homePage.topBar.menuButton;
    // A link to a section of this page: the test strategy's pages lead
    // away from it since 2026-12-13, which would close the menu by leaving
    // it.
    const experience = homePage.topBar.link("Experience");

    await test.step("closed: no links, no sideways scroll", async () => {
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(experience).toBeHidden();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    await test.step("Let’s talk is hidden until it opens, in a panel across the window under the bar", async () => {
      const nav = homePage.topBar.sections;
      await expect(homePage.topBar.contactLink).toBeHidden();

      await menu.click();
      await expect(homePage.topBar.contactLink).toBeVisible();
      // The panel is the navigation itself: from one edge of the window to
      // the other, right under the bar's 80px row, in the bar's own white
      // (#FFFFFF), once it has slid into place.
      const content = await homePage.contentWidth();
      await expect
        .poll(async () => {
          const { x, y, width } = (await nav.boundingBox())!;
          return [x, y, width].map(Math.round);
        })
        .toEqual([0, 80, content]);
      await expect(nav).toHaveCSS("background-color", WHITE);
      // The theme switch is in the footer, not the menu.
      await expect(nav.getByRole("button", { name: "Dark mode" })).toHaveCount(
        0,
      );
      await page.keyboard.press("Escape");
    });

    await test.step("opens, then closes after a link is chosen", async () => {
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      await expect(experience).toBeVisible();

      await experience.click();
      await expect(experience).toBeHidden();
      // The words marked in the big line the section opens on.
      await expect(homePage.experience.marked).toBeInViewport();
    });

    await test.step("Escape closes it and returns focus", async () => {
      await menu.click();
      await page.keyboard.press("Escape");
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(menu).toBeFocused();
    });
  });

  test("on a desktop the six links sit in the bar under “Let’s talk”, bare or raised @desktop", async ({
    homePage,
  }) => {
    const bar = homePage.topBar.strip;
    const nav = homePage.topBar.sections;
    const contact = homePage.topBar.contactLink;
    const first = homePage.topBar.link("How I test");
    // "Test strategy" ends the row and is a button, not a link, since
    // 2026-12-13: it opens the strategy's pages instead of leading anywhere.
    const last = homePage.topBar.siteToggle;
    const rowEnd = last;

    await expect(homePage.topBar.menuButton).toBeHidden();
    await expect(last).toBeVisible();
    await expect(nav.getByRole("listitem")).toHaveCount(6);
    // 18px semibold, as the reference page's menu, beside the wordmark: a
    // drawing 76px tall, which is two lines of 40px letters and the j's tail.
    await expect(last).toHaveCSS("font-size", "18px");
    await expect(last).toHaveCSS("font-weight", "600");
    await expect(homePage.topBar.wordmark).toHaveCSS("height", "76px");

    const content = await homePage.contentWidth();
    // The content's edge, as far in from the window's as the wordmark
    // starts on the left (the layout spec checks that one against the
    // gutters): half of what the page's width leaves beside the 1160px of
    // content, which takes in 12px of centring and the 48px gutter. 60px
    // in Chrome's 1280px; 55px in Safari, whose scrollbar takes 10px of the
    // page's width (the Safari workflow, 2026-12-02).
    const edge = Math.round((await homePage.topBar.wordmark.boundingBox())!.x);
    expect(edge).toBe(Math.round((content - 1160) / 2));
    // Measured against the strip's own edges, so it holds while the strip
    // slides back into the window.
    const layout = async () => {
      const strip = (await bar.boundingBox())!;
      const button = (await contact.boundingBox())!;
      const start = (await first.boundingBox())!;
      const end = (await last.boundingBox())!;
      const row = (await rowEnd.boundingBox())!;
      return {
        barHeight: Math.round(strip.height),
        contactHeight: Math.round(button.height),
        contactStartsInTheBar: button.y >= strip.y,
        linksEndInTheBar: end.y + end.height <= strip.y + strip.height,
        contactToLinks: Math.round(end.y - (button.y + button.height)),
        linksOffOneRow: Math.round(Math.abs(end.y - start.y)),
        contactToEdge: Math.round(content - (button.x + button.width)),
        linksToEdge: Math.round(content - (row.x + row.width)),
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
    await homePage.scrollInSteps(300);
    await homePage.scrollInSteps(-100);
    await expect(bar).not.toHaveCSS("box-shadow", "none");
    await expect.poll(layout).toEqual(expected);
  });

  test("“Let’s talk” is the bar's olive button, Plum Noir with white words under the pointer @desktop", async ({
    homePage,
  }) => {
    const contact = homePage.topBar.contactLink;

    // The olive (#4D6B14) with white words, and the buttons' 8px corners.
    await expect(contact).toHaveCSS("background-color", OLIVE);
    await expect(contact).toHaveCSS("color", WHITE);
    await expect(contact).toHaveCSS("border-top-left-radius", "8px");
    await contact.hover();
    // The headings' Plum Noir (#1E1218) with white words, once the fade ends.
    await expect(contact).toHaveCSS("background-color", PLUM_NOIR);
    await expect(contact).toHaveCSS("color", WHITE);
  });

  test("a link under the pointer turns to the link colour, with no background or line @desktop", async ({
    page,
    homePage,
  }) => {
    const link = homePage.topBar.link("References");
    const look = () =>
      link.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          color: style.color,
          background: style.backgroundColor,
          line: style.textDecorationLine,
        };
      });

    // At the top of the page the bar stands bare on the hero's photograph,
    // so its words are white and turn Wasabi under the pointer, as on every
    // dark block (since 2026-12-15; they were the headings' Plum Noir in
    // both states while the hero was a light band).
    expect(await look()).toMatchObject({ color: WHITE });
    await link.hover();
    await expect.poll(async () => (await look()).color).toBe(WASABI);

    // Filled, a step down the page and a little back up, it is the light
    // strip it is everywhere else: the headings' Plum Noir (#1E1218) at
    // rest, with the pointer taken off it first.
    await page.mouse.move(0, 400);
    await homePage.scrollInSteps(800);
    await homePage.scrollInSteps(-150);
    await expect.poll(async () => (await look()).color).toBe(PLUM_NOIR);
    await link.hover();
    // The links' olive (#4D6B14) under the pointer, once the fade ends.
    await expect.poll(async () => (await look()).color).toBe(OLIVE);
    // No pill behind the link and no line under it: both were dropped.
    expect(await look()).toMatchObject({
      background: TRANSPARENT,
      line: "none",
    });
  });

  test("the menu button is a plum square with white lines, darker under the pointer @mobile", async ({
    homePage,
  }) => {
    const menu = homePage.topBar.menuButton;
    const lineColour = async () => (await homePage.topBar.menuColours()).line;

    // 48px, more than a finger's width, with the buttons' 8px corners, in
    // the muted plum (#574850).
    await expect
      .poll(async () => {
        const { width, height } = (await menu.boundingBox())!;
        return [width, height].map(Math.round);
      })
      .toEqual([48, 48]);
    await expect(menu).toHaveCSS("border-top-left-radius", "8px");
    await expect(menu).toHaveCSS("background-color", INK_MUTED);
    // Its three lines are drawn in its text colour, white.
    await expect(menu).toHaveCSS("color", WHITE);
    await expect.poll(lineColour).toBe(WHITE);
    await menu.hover();
    // Plum Noir (#1E1218) under the pointer, once the fade ends.
    await expect(menu).toHaveCSS("background-color", PLUM_NOIR);
  });

  // On a strategy page, the longest of them: the place is saved and
  // returned to on every page of the site, and a long page is where a jump
  // through the page would show. It ran on the hub, with a case study open,
  // until 2026-12-13, when the user had that page removed.
  test("a reload keeps the place, without scrolling by itself", async ({
    page,
    thisSitePage,
  }) => {
    await thisSitePage.goto("/this-site/risks/");
    await thisSitePage.part("Traceability").scrollIntoViewIfNeeded();
    // Wait until the scroll has settled.
    await expect
      .poll(async () => {
        const first = await thisSitePage.scrollY();
        // eslint-disable-next-line playwright/no-wait-for-timeout -- measures scrollY over a window, to prove the scroll has stopped
        await page.waitForTimeout(200);
        return (await thisSitePage.scrollY()) - first;
      })
      .toBe(0);
    const place = Math.round(await thisSitePage.scrollY());
    expect(place).toBeGreaterThan(0);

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
    await expect(thisSitePage.part("Traceability")).toBeVisible();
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
    homePage,
  }) => {
    const bar = homePage.topBar.strip;
    await homePage.scrollInSteps(1500);
    await expect(bar).not.toBeInViewport();
    const place = Math.round(await homePage.scrollY());

    // Record, on every frame of the reload, whether the visitor can see the
    // bar: the page is shown and any of the strip is in the window.
    await page.addInitScript(() => {
      const frames: { y: number; seen: boolean }[] = [];
      Object.assign(window, { barFrames: frames });
      const record = () => {
        // The strip is two steps up from the wordmark, as in TopBar's strip.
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
      .poll(async () => Math.round(await homePage.scrollY()))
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

    await homePage.scrollInSteps(-300);
    await expect(bar).toBeInViewport();
  });

  test("a reload at the top stays at the top, even when the browser skips pagehide (#26)", async ({
    page,
    homePage,
  }) => {
    // A reload part way down leaves that place saved.
    await homePage.scrollInSteps(1500);
    await page.reload();
    await expect
      .poll(async () => Math.round(await homePage.scrollY()))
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
    await homePage.scrollInSteps(-2000);
    await expect.poll(() => homePage.scrollY()).toBe(0);
    // eslint-disable-next-line playwright/no-wait-for-timeout -- lets the scroll position be saved before the reload
    await page.waitForTimeout(300);
    await page.reload();
    // eslint-disable-next-line playwright/no-wait-for-timeout -- lets the restore run; replace with a poll on the bar's state (audit step 5)
    await page.waitForTimeout(800);

    expect(await homePage.scrollY()).toBe(0);
    await expect(homePage.topBar.strip).toBeInViewport();
  });

  test("keyboard users can skip straight to the content", async ({
    page,
    homePage,
    browserName,
  }) => {
    const skip = homePage.skipLink;
    // The page renders with JavaScript; a Tab pressed earlier has nothing to focus.
    await expect(skip).toBeAttached();

    // Safari's Tab skips links unless "Press Tab to highlight each item" is
    // on in its settings; Option+Tab reaches them.
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();

    await page.keyboard.press("Enter");

    await expect(homePage.main).toBeFocused();
  });
});

test.describe("Navigation in the dark theme", () => {
  test.use({ colorScheme: "dark" });

  test("the raised top bar is the card colour, which no band under it takes @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();
    const bar = homePage.topBar.strip;
    // Down, then a little back up: the bar returns, raised.
    await homePage.scrollInSteps(800);
    await homePage.scrollInSteps(-150);

    // The card colour (#3F2F39), a little see-through, with the theme's
    // near-white words (#F7F4F6).
    await expect(bar).toHaveCSS("background-color", "rgba(63, 47, 57, 0.94)");
    await expect(bar).toHaveCSS("color", NIGHT_TEXT);
    // The strongest band it floats over is How I use AI, #3A2933 in this
    // theme: a different colour, so the bar stands out.
    await expect(homePage.howIUseAI.root).toHaveCSS(
      "background-color",
      NIGHT_AI,
    );
  });

  test("“Let’s talk” turns white with black words under the pointer, where Plum Noir would vanish @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();
    const hire = homePage.topBar.contactLink;

    // The accent at rest: Wasabi here, where the light theme has the olive.
    await expect(hire).toHaveCSS("background-color", WASABI);
    await hire.hover();
    // White (#FFFFFF) with black words, the footer button's resting look,
    // once the 0.3 s fade ends: the light theme's Plum Noir would vanish on
    // this theme's dark header.
    await expect(hire).toHaveCSS("background-color", WHITE);
    await expect(hire).toHaveCSS("color", "rgb(0, 0, 0)");
  });

  test("up to tablets the top bar lets the hero's photograph show at the top, and is the card colour once filled, solid @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();
    const bar = homePage.topBar.strip;

    // At the top of the page it shows nothing of itself: the hero's band,
    // which starts under it, runs on behind the wordmark and the menu
    // button (the user, 2026-12-02, when it was still filled there; since
    // 2026-12-15 what runs on behind it is the photograph, which fills the
    // band from its very top). Near-white words, no shadow.
    await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    await expect(bar).toHaveCSS("color", NIGHT_TEXT);
    await expect(bar).toHaveCSS("box-shadow", "none");
    await expect
      .poll(() =>
        homePage.hero.root.evaluate((header) => {
          const band = header.firstElementChild!;
          return {
            top: Math.round(band.getBoundingClientRect().top),
            picture: Math.round(
              band.querySelector("img")!.getBoundingClientRect().top,
            ),
          };
        }),
      )
      .toEqual({ top: 0, picture: 0 });
    // Down, then a little back up: it returns filled (#3F2F39), solid, with
    // its shadow.
    await homePage.scrollInSteps(800);
    await homePage.scrollInSteps(-150);
    await expect(bar).toBeInViewport();
    await expect(bar).not.toHaveCSS("box-shadow", "none");
    await expect(bar).toHaveCSS("background-color", NIGHT_CARD);
  });
});

// Windows high contrast (and any other forced-colours mode) replaces the
// page's colours with the system palette: an author's colour is overridden,
// so the three lines drawn with currentColor went the colour of the button
// behind them and the menu button looked empty.
test.describe("Navigation in forced colours", () => {
  test.use({ forcedColors: "active" });

  test("the menu button's lines stay visible @mobile", async ({ homePage }) => {
    await homePage.goto();

    const colours = await homePage.topBar.menuColours();

    // The system's own text colour, whichever palette the visitor has, and
    // never the colour it sits on.
    expect(colours.line).toBe(colours.text);
    expect(colours.line).not.toBe(colours.behind);
  });
});

// The pages under "Test strategy" (2026-12-13, named "This site" until
// later that day): the item leads nowhere itself since the hub page went.
// On wide screens the pointer opens the five pages and the visitor picks
// one, with a click or Enter opening them too, for the keyboard; the phone
// menu lists them under a plain label, with nothing to toggle. Under the
// label, in both places, a quiet caption says the strategy is this very
// site's, which the name itself no longer does.
test.describe("The pages under Test strategy", () => {
  test("open as the pointer reaches the item and lead to a page @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const toggle = homePage.topBar.siteToggle;
    const panel = homePage.topBar.sitePages;

    await expect(panel).toBeHidden();
    // The user's ask: hovering alone opens them.
    await toggle.hover();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // The caption over them, the one thing the label no longer says.
    await expect(homePage.topBar.sitePagesCaption).toBeVisible();
    // The bar itself does not change under the pointer: at the top of the
    // page it stays bare, as it is for the other five links, and the panel
    // carries its own colour and shadow. It filled here until 2026-12-13.
    await expect(homePage.topBar.strip).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
    await expect(homePage.topBar.strip).toHaveCSS("box-shadow", "none");
    // The five pages, in the order the work happens, as plain links. "The
    // case study" stood first, above a hairline, and every title carried
    // its number, until 2026-12-13, when the user had both taken out.
    await expect(panel.getByRole("link")).toHaveText([
      "Risk analysis",
      "Test levels",
      "Automation framework",
      "Quality gates",
      "Test effectiveness",
    ]);

    await panel.getByRole("link", { name: "Risk analysis" }).click();

    await expect(page).toHaveURL(/\/this-site\/risks\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Risk analysis",
    );
  });

  // The pointer leaving the item closes them again, and the gap between the
  // item and the panel is bridged, so crossing it keeps them open.
  test("close as the pointer leaves, and stay open across the gap @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();
    const toggle = homePage.topBar.siteToggle;
    const panel = homePage.topBar.sitePages;

    await toggle.hover();
    await expect(panel).toBeVisible();
    await panel.getByRole("link", { name: "Test levels" }).hover();
    await expect(panel).toBeVisible();

    await homePage.topBar.wordmark.hover();
    await expect(panel).toBeHidden();
  });

  // It is a control, not a link, so the keyboard and screen readers are
  // told what it does and never follow it to a page that no longer exists.
  test("open from the keyboard, and lead nowhere themselves @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const toggle = homePage.topBar.siteToggle;

    await expect(
      homePage.topBar.sections.getByRole("link", { name: "Test strategy" }),
    ).toHaveCount(0);
    await toggle.focus();
    await page.keyboard.press("Enter");

    await expect(homePage.topBar.sitePages).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    // No link to the case study either: it was the panel's first row for a
    // few hours on 2026-12-13, and left the site with the hub.
    await expect(
      homePage.topBar.sitePages.getByRole("link", { name: "The case study" }),
    ).toHaveCount(0);
    await expect(homePage.topBar.sitePages.getByRole("link")).toHaveCount(5);
  });

  test("close on Escape with focus back, and on a click outside @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const toggle = homePage.topBar.siteToggle;
    await toggle.click();
    await expect(homePage.topBar.sitePages).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(homePage.topBar.sitePages).toBeHidden();
    await expect(toggle).toBeFocused();

    await toggle.click();
    await expect(homePage.topBar.sitePages).toBeVisible();
    await homePage.hero.heading.click();
    await expect(homePage.topBar.sitePages).toBeHidden();
  });

  test("sit in the phone menu under Test strategy, with nothing to toggle @mobile", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    await expect(homePage.topBar.siteToggle).toBeHidden();

    await homePage.topBar.menuButton.click();
    // The label and its caption stand over the five, with no control on
    // either: the pages are simply there.
    await expect(homePage.topBar.siteMenuCaption).toBeVisible();
    await expect(homePage.topBar.sitePages).toBeHidden();
    await homePage.topBar.sections
      .getByRole("link", { name: "Test levels" })
      .click();

    await expect(page).toHaveURL(/\/this-site\/levels\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Test levels",
    );
  });
});
