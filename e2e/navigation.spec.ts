import { test, expect } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  PLUM_NOIR,
  NIGHT,
  OLIVE,
  WASABI,
  NIGHT_CARD,
  NIGHT_TEXT,
  QUIET_WHITE,
} from "./data/colours";

// The accent a step lighter, which the menu button takes under the pointer
// (brand.accentHover, #E6EE6A): this spec is the only one that reads it.
// The bar's hairline is a see-through white wherever it stands on a dark
// block, which is every page of the site now, so that colour moved to
// data/colours.ts when this spec stopped being the only one to read it.
const WASABI_LIGHT = "rgb(230, 238, 106)";

test.describe("Navigation", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  // "References" and "Test strategy" are not here: since 2026-12-13 they
  // stand in the bar's second group and lead off the homepage, to pages of
  // their own, rather than to a section of it (the tests further down).
  test("the top bar links to each section @smoke", async ({
    page,
    homePage,
  }) => {
    for (const [link, section] of [
      ["Experience", "Experience"],
      ["Skills", "Skills & learning"],
      ["How I test", "How I test"],
      ["AI", "How I use AI"],
    ]) {
      await test.step(link, async () => {
        await (await homePage.topBar.sectionLink(link)).click();
        // A link scrolls to the section's own heading, and that is what is
        // measured: the section's box is not, since a band's padding is
        // deeper than the heading's scroll margin and its edge then begins
        // above the window (-23px on a desktop, -7px on a phone, measured
        // on 2026-12-16 when this test asked for 0 and the page was right).
        // Until that day a section landed under the bar, which followed the
        // window and was in sight after a link; the bar stays at the top of
        // the page now and covers nothing, so html's scroll-padding-top is
        // 16px and no longer the bar's height.
        const region = homePage.section(section);
        const heading = homePage.sectionHeading(section);
        // Where the heading stops: the browser lines its scroll box up with
        // the scroll port's own padding, so its top lands 16px
        // (scroll-padding-top) plus its scroll-margin-top, the section's
        // opening, under the window's edge. A pixel either way for
        // subpixel layout.
        const landing = async () => {
          const box = (await heading.boundingBox())!;
          const margin = await heading.evaluate((element) =>
            parseFloat(getComputedStyle(element).scrollMarginTop),
          );
          return Math.round(box.y - margin);
        };

        await expect(region).toBeInViewport();
        // Wait until the smooth scroll has stopped before measuring. A poll
        // on the landing itself would be satisfied by a value the heading
        // only passes through on its way: with html's scroll-padding-top
        // set to 0 to test this test (2026-12-17), six of the eight steps
        // still passed, because 16px is a place every arriving heading
        // crosses.
        await expect
          .poll(async () => {
            const first = await homePage.scrollY();
            // eslint-disable-next-line playwright/no-wait-for-timeout -- measures scrollY over a window, to prove the scroll has stopped
            await page.waitForTimeout(200);
            return (await homePage.scrollY()) - first;
          })
          .toBe(0);

        const stopped = await landing();
        expect(stopped, `${link} lands`).toBeGreaterThanOrEqual(15);
        expect(stopped, `${link} lands`).toBeLessThanOrEqual(17);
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

  // The user, 2026-12-16: the navigation is always at the very top of the
  // page, whatever the screen, and moving the scroll is not to make it
  // appear. So the strip is part of the page and the page scrolls past it:
  // nothing of it follows the window, nothing fills it on the way down and
  // nothing brings it back on the way up. Until that day it slid out of
  // sight from the first step, took its fill as it went, and came back
  // raised after 16px of scrolling up.
  test("the top bar stands at the very top of the page, and the page scrolls past it", async ({
    homePage,
    page,
  }) => {
    const bar = homePage.topBar.strip;
    // eslint-disable-next-line playwright/no-conditional-in-test -- the strip differs by project: one row of 80px up to tabletVerticalMax (991px), 144px above it
    const height = page.viewportSize()!.width <= 991 ? 80 : 144;
    // Where the strip's top edge stands in the window, measured against how
    // far the page itself has been scrolled: a strip in the flow moves with
    // the page step for step, so the two always cancel out. One stuck to
    // the window would hold the edge at 0 however far the page went, and
    // one that slid away would take it further up than the page did.
    const travel = async () =>
      Math.round((await bar.boundingBox())!.y + (await homePage.scrollY()));

    await test.step("at the top: across the window, over the hero, bare", async () => {
      const content = await homePage.contentWidth();
      await expect
        .poll(async () => {
          const box = (await bar.boundingBox())!;
          return [box.x, box.y, box.width, box.height].map(Math.round);
        })
        .toEqual([0, 0, content, height]);
      expect((await homePage.hero.root.boundingBox())?.y).toBe(0);
      await expect(bar).toHaveCSS("background-color", TRANSPARENT);
      await expect(bar).toHaveCSS("box-shadow", "none");
      // In the flow, never stuck to the window.
      await expect(bar).toHaveCSS("position", "relative");
    });

    await test.step("scrolling down, still over the hero: it goes up with the page, and stays bare", async () => {
      await homePage.scrollInSteps(200);
      await expect.poll(travel).toBe(0);
      await expect(bar).not.toBeInViewport();
      await expect(bar).toHaveCSS("background-color", TRANSPARENT);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });

    await test.step("further down: still only as far up as the page has gone", async () => {
      await homePage.scrollInSteps(1500);
      await expect.poll(travel).toBe(0);
      await expect(bar).not.toBeInViewport();
      await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    });

    await test.step("scrolling back up: nothing of it returns before the page does", async () => {
      await homePage.scrollInSteps(-300);
      await expect.poll(travel).toBe(0);
      await expect(bar).not.toBeInViewport();
      await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    });

    await test.step("a little short of the top: still bare, its foot just under the window's edge", async () => {
      await homePage.jumpToY(30);

      await expect.poll(travel).toBe(0);
      await expect(bar).toBeInViewport();
      await expect(bar).toHaveCSS("background-color", TRANSPARENT);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });

    await test.step("back where it started: exactly where it was", async () => {
      await homePage.jumpToY(0);

      await expect
        .poll(async () => Math.round((await bar.boundingBox())!.y))
        .toBe(0);
      await expect(bar).toHaveCSS("background-color", TRANSPARENT);
      await expect(bar).toHaveCSS("box-shadow", "none");
    });
  });

  // The behaviour this replaced, until 2026-12-16: a link's smooth scroll
  // reads as scrolling down, which used to hide the bar, so it was held in
  // sight for the next link. Nothing holds it now – it simply stays where
  // the page left it.
  test("a link to a section leaves the top bar above the window, and scrolling up does not fetch it back @desktop", async ({
    page,
    homePage,
  }) => {
    const bar = homePage.topBar.strip;

    await homePage.topBar.link("Skills").click();
    await expect(page).toHaveURL(/#skills$/);
    await expect.poll(() => homePage.topBar.bottom()).toBeLessThanOrEqual(0);

    // A deliberate move back up, further than the 16px that used to bring
    // it back: the bar comes no closer than the page itself does.
    for (let step = 0; step < 6; step++) {
      await page.mouse.wheel(0, -100);
      // eslint-disable-next-line playwright/no-wait-for-timeout -- paces the wheel steps, as a real wheel sends them
      await page.waitForTimeout(40);
    }
    await expect(bar).not.toBeInViewport();
    await expect
      .poll(async () =>
        Math.round((await bar.boundingBox())!.y + (await homePage.scrollY())),
      )
      .toBe(0);
  });

  // Two tests stood here until 2026-12-16, both about the fill: that a jump
  // down the page filled the strip at once rather than mid-fade, and that
  // coming back over the hero it faded. The strip has no fill to arrive now,
  // so what is checked is that nothing of it changes while the page moves.
  test("the strip keeps one look while the page moves @desktop", async ({
    homePage,
  }) => {
    // Every frame for two fifths of a second from a jump down the page, the
    // move that used to fill it at once: one colour, the bare strip's own.
    const seen = homePage.topBar.strip.evaluate(
      (element) =>
        new Promise<string[]>((resolve) => {
          const colours = new Set<string>();
          let frames = 0;
          const frame = () => {
            colours.add(getComputedStyle(element).backgroundColor);
            if (++frames < 24) {
              requestAnimationFrame(frame);
            } else {
              resolve([...colours]);
            }
          };
          requestAnimationFrame(frame);
        }),
    );

    await homePage.topBar.link("Experience").click();

    expect(await seen).toEqual([TRANSPARENT]);
  });

  // **A line along its foot since 2026-12-16** (the user, after
  // terraquest.co.uk, whose navigation carries one). With no fill left in
  // any state, that hairline is the whole of the bar's edge, and on the
  // hero's photograph it is a see-through white, as the words over it are
  // white. **Wide screens alone since 2026-12-17**, when the user had it
  // off the phone row ("usun ten border!"): there the menu panel's own top
  // line falls right under it, and the two read as one thick rule. The
  // phone row's bare foot is asserted below, in "takes no colour of its
  // own at all @mobile", where the bar's colours in every state are.
  test("draws a hairline along the bar's foot, and nothing else of itself @desktop", async ({
    homePage,
  }) => {
    const strip = homePage.topBar.strip;

    await expect(strip).toHaveCSS("border-bottom-width", "1px");
    await expect(strip).toHaveCSS("border-bottom-style", "solid");
    await expect(strip).toHaveCSS("border-bottom-color", QUIET_WHITE);
    // No fill, no shadow: the line is the edge.
    await expect(strip).toHaveCSS("background-color", TRANSPARENT);
    await expect(strip).toHaveCSS("box-shadow", "none");

    // And it is the same line once the page has moved past it.
    await homePage.scrollInSteps(700);

    await expect(strip).toHaveCSS("border-bottom-color", QUIET_WHITE);
    await expect(strip).toHaveCSS("box-shadow", "none");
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
      const panel = homePage.topBar.menuPanel;
      await expect(homePage.topBar.contactLink).toBeHidden();
      // **Shut, the panel stands a whole height above the window that
      // clips it**, which is the bar's own bottom edge, so no part of it
      // is on the page: it comes down from under the bar and goes back
      // under it (the user, 2026-12-17), where a grid row growing from 0fr
      // had revealed the links where they already stood and could not
      // shrink past the panel's own padding.
      // Shut, it is also out of the accessibility tree, so it is measured
      // through the button that owns it rather than by its role.
      await expect
        .poll(() => homePage.topBar.menuPanelBottom())
        .toBeLessThanOrEqual(80);

      await menu.click();
      await expect(homePage.topBar.contactLink).toBeVisible();
      // Open: from one edge of the window to the other, right under the
      // bar's 80px row, in the navigation's own colour, which is the dark
      // panel in both themes since 2026-12-17 (the bar's white until then).
      const content = await homePage.contentWidth();
      await expect
        .poll(async () => {
          const { x, y, width } = (await panel.boundingBox())!;
          return [x, y, width].map(Math.round);
        })
        .toEqual([0, 80, content]);
      await expect(panel).toHaveCSS("background-color", NIGHT_CARD);
      // The window it slides through carries no colour of its own.
      await expect(nav).toHaveCSS("background-color", TRANSPARENT);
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

  test("on a desktop the six links sit in the bar under “Let’s talk” @desktop", async ({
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
    // Measured against the strip's own edges, so it reads the same
    // wherever the page stands.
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
    // Down the page and back to the top: it has no second look to take
    // since 2026-12-16, so its contents stand exactly where they did and it
    // keeps its bare strip and its hairline.
    await homePage.scrollInSteps(300);
    await homePage.jumpToY(0);
    await expect(bar).toHaveCSS("box-shadow", "none");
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

    // The bar stands on the hero's photograph, so its words are white and
    // turn Wasabi under the pointer, as on every dark block (since
    // 2026-12-15; they were the headings' Plum Noir in both states while
    // the hero was a light band). Scrolling no longer makes them anything
    // else: the strip went with the page on 2026-12-16 and never fills, so
    // the heading ink is read where a band and not a photograph stands
    // under the bar, on a strategy page (e2e/this-site.spec.ts).
    expect(await look()).toMatchObject({ color: WHITE });
    await link.hover();
    await expect.poll(async () => (await look()).color).toBe(WASABI);

    // A step down the page and back up changes nothing about the words.
    await page.mouse.move(0, 400);
    await homePage.scrollInSteps(800);
    await homePage.scrollInSteps(-150);
    await expect.poll(async () => (await look()).color).toBe(WHITE);
    // No pill behind the link and no line under it: both were dropped.
    expect(await look()).toMatchObject({
      background: TRANSPARENT,
      line: "none",
    });
  });

  // **Wasabi since 2026-12-16**, at the user's word, with the dark page's
  // ink for its three lines: the accent's own pair, 12.6:1, where the white
  // lines it had until then would be 1.3:1 on it. It was the muted plum
  // (#574850) with white lines, as on the reference page.
  test("the menu button is a Wasabi square with ink lines, lighter under the pointer @mobile", async ({
    homePage,
  }) => {
    const menu = homePage.topBar.menuButton;
    const lineColour = async () => (await homePage.topBar.menuColours()).line;

    // 48px, more than a finger's width, with the buttons' 8px corners.
    await expect
      .poll(async () => {
        const { width, height } = (await menu.boundingBox())!;
        return [width, height].map(Math.round);
      })
      .toEqual([48, 48]);
    await expect(menu).toHaveCSS("border-top-left-radius", "8px");
    await expect(menu).toHaveCSS("background-color", WASABI);
    // Its three lines are drawn in its text colour, the dark page's ink.
    await expect(menu).toHaveCSS("color", NIGHT);
    await expect.poll(lineColour).toBe(NIGHT);
    expect(await homePage.topBar.menuColours()).not.toMatchObject({
      line: WHITE,
    });
    await menu.hover();
    // A step lighter (#E6EE6A) under the pointer, as the accent's other
    // controls are, once the fade ends.
    await expect(menu).toHaveCSS("background-color", WASABI_LIGHT);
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

  test("a reload below the top never shows the top of the page (#25)", async ({
    page,
    homePage,
  }) => {
    const bar = homePage.topBar.strip;
    await homePage.scrollInSteps(1500);
    await expect(bar).not.toBeInViewport();
    const place = Math.round(await homePage.scrollY());

    // Record, on every frame of the reload, whether the visitor can see the
    // top of the page: it is shown and any of the strip, which stands at
    // the very top of it, is in the window. Until 2026-12-16 the bar held
    // itself out of sight for this; now it is simply as far up as the page
    // is, so a frame with it in the window is a frame drawn at the top.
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

    // Back at the top of the page, and only there, the bar is in sight.
    await homePage.jumpToY(0);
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

  // It was "the raised top bar is the card colour, which no band under it
  // takes" until 2026-12-16: the bar floated over the sections and had to
  // be told from the one it crossed. It floats over nothing now, so what is
  // checked is that the dark theme leaves it bare as well.
  test("the top bar stands bare on the hero's photograph, and scrolling never fills it @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();
    const bar = homePage.topBar.strip;

    // Nothing of itself at the top of the page: the theme's near-white
    // words (#F7F4F6) on the photograph, no fill, no shadow.
    await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    await expect(bar).toHaveCSS("color", NIGHT_TEXT);
    await expect(bar).toHaveCSS("box-shadow", "none");

    // Down the page and a little back up: the move that used to bring it
    // back filled in the card colour (#3F2F39 at 94%).
    await homePage.scrollInSteps(800);
    await homePage.scrollInSteps(-150);

    await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    await expect(bar).toHaveCSS("box-shadow", "none");
  });

  test("“Let’s talk” turns white with black words under the pointer, where Plum Noir would vanish @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();
    const hire = homePage.topBar.contactLink;

    // The accent at rest: Wasabi here, where the light theme has the olive.
    await expect(hire).toHaveCSS("background-color", WASABI);
    await hire.hover();
    // White (#FFFFFF) with black words once the 0.3 s fade ends: the light
    // theme's Plum Noir would vanish on this theme's dark header. It was the
    // footer button's resting look until 2026-12-16, when that button took
    // this one's fill instead.
    await expect(hire).toHaveCSS("background-color", WHITE);
    await expect(hire).toHaveCSS("color", "rgb(0, 0, 0)");
  });

  test("up to tablets the top bar lets the hero's photograph show, and takes no colour of its own at all @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();
    const bar = homePage.topBar.strip;

    // At the top of the page it shows nothing of itself: the hero's band,
    // which starts under it, runs on behind the wordmark and the menu
    // button (the user, 2026-12-02, when it was still filled there; since
    // 2026-12-15 what runs on behind it is the photograph, which fills the
    // band from its very top). Near-white words, no shadow, and since
    // 2026-12-17 no line along its foot either: the hairline the wide bar
    // carries went from the phone row, where the menu panel's own top line
    // falls right under it ("usun ten border!").
    await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    await expect(bar).toHaveCSS("color", NIGHT_TEXT);
    await expect(bar).toHaveCSS("box-shadow", "none");
    await expect(bar).toHaveCSS("border-bottom-width", "0px");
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
    // Scrolling leaves it bare since 2026-12-16: the fill it took with the
    // first step down, and the slide that went with it, are gone.
    await homePage.scrollInSteps(800);
    await homePage.scrollInSteps(-150);
    await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    await expect(bar).toHaveCSS("box-shadow", "none");
    await expect(bar).toHaveCSS("border-bottom-width", "0px");

    // The phone menu was the last thing that filled it, until the user had
    // the brown fill off too (2026-12-16): the strip stays bare with the
    // menu open, where the photograph is behind it either way, and the
    // panel hanging under it carries the card colour (#3F2F39) itself.
    await homePage.jumpToY(0);
    await homePage.topBar.menuButton.click();

    await expect(bar).toBeInViewport();
    await expect(bar).toHaveCSS("background-color", TRANSPARENT);
    await expect(bar).toHaveCSS("box-shadow", "none");
    await expect(homePage.topBar.menuPanel).toHaveCSS(
      "background-color",
      NIGHT_CARD,
    );
    // The nav itself is only the window the panel slides through since
    // 2026-12-17, so it carries no colour at all.
    await expect(homePage.topBar.sections).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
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
    // The five pages, in the order the work happens. "The case study"
    // stood first, above a hairline, and every title carried its number,
    // until 2026-12-13, when the user had both taken out. **Since
    // 2026-12-17 each row carries the title and a line of what the page
    // holds** (the user, after terraquest.co.uk), so the panel answers
    // which of the five to open, not only what they are called.
    await expect(panel.getByRole("link")).toHaveText([
      "Risk analysis Fifteen risks, ranked and traced",
      "Test levels Six levels, static to acceptance",
      "Automation framework Playwright, page objects, lint rules",
      "Quality gates Eight gates before each deploy",
      "Test effectiveness Mutation score and dated results",
    ]);
    // The line stands under the title, not beside it, so the row reads
    // down: a drawing on the left, across from both lines.
    const row = panel.getByRole("link").first();
    const title = (await row.getByText("Risk analysis").boundingBox())!;
    const line = (await row
      .getByText("Fifteen risks, ranked and traced")
      .boundingBox())!;
    expect(line.y).toBeGreaterThan(title.y + title.height - 2);
    expect(line.x).toBe(title.x);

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

  // The menu has its own control over the five since 2026-12-17 (the
  // user): they open and close there as they do on the item above them,
  // and the menu stays one screen long with them shut. They stood open
  // under a plain label, with nothing to toggle, from 2026-12-13 until
  // then.
  test("open and close under Test strategy in the phone menu @mobile", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    // The panel is for wide screens alone; the menu holds the five itself.
    await expect(homePage.topBar.sitePages).toBeHidden();

    await homePage.topBar.menuButton.click();
    const menuToggle = homePage.topBar.siteToggle;
    const levels = homePage.topBar.sections.getByRole("link", {
      name: /^Test levels/,
    });
    // The label and its caption, with the pages shut behind them: this is
    // the homepage, not one of the five.
    await expect(homePage.topBar.siteMenuCaption).toBeVisible();
    await expect(menuToggle).toHaveAttribute("aria-expanded", "false");
    await expect(levels).toBeHidden();

    await menuToggle.click();

    await expect(menuToggle).toHaveAttribute("aria-expanded", "true");
    await expect(levels).toBeVisible();
    await levels.click();

    await expect(page).toHaveURL(/\/this-site\/levels\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Test levels",
    );
  });
});
