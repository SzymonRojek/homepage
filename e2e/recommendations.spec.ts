import { test, expect } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  SURFACE,
  PLUM_NOIR,
  OLIVE,
  WASABI,
  NIGHT_BAND,
  NIGHT_CARD,
  NIGHT_TEXT,
} from "./data/colours";

const jimsClosingLine =
  "I'd gladly work with him in the future and you will be fortunate if you get to work with him.";
const sushantsPullQuote =
  "He regularly identified complex defects and edge-case scenarios that others overlooked, helping to improve solution quality and reduce delivery risk.";
const sushantsOpening =
  "I am pleased to recommend Szymon Rojek, whom I have worked with for approximately three and a half years.";

test.describe("Recommendations", () => {
  test("opens on its title, then three cards, then the rest on request", async ({
    homePage,
  }) => {
    await homePage.goto();

    await expect(
      homePage.main.getByRole("heading", { level: 2 }).last(),
    ).toHaveText("References");
    // The big line, its last words in the accent: how many wrote, and
    // that every word is theirs. No quotation stands above the cards.
    await expect(homePage.references.title).toBeVisible();
    await expect(homePage.references.titleMark).toHaveText(
      "in their own words",
    );
    await expect(
      homePage.references.root.getByText("“", { exact: true }),
    ).toHaveCount(0);
    // Three cards under it, newest first; the rest wait behind the button.
    await expect(homePage.references.quotes.getByRole("strong")).toHaveText([
      "Sushant Gupta",
      "David Puttock",
      "John Burrows",
    ]);
    // A card: who and their words, with no topic label and no line on how
    // they know me (both dropped on 2026-11-30).
    const sushant = homePage.references.card("Sushant Gupta");
    await expect(sushant.getByRole("figure")).toContainText(
      "Staff Solution Architect at Equiniti",
    );
    await expect(
      sushant.getByText(sushantsPullQuote, { exact: true }),
    ).toBeVisible();
    await expect(
      homePage.references.root.getByText("Edge cases & risk"),
    ).toHaveCount(0);

    const button = homePage.references.showAll;
    await expect(button).toHaveText("Show all references");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveText("Show fewer references");
    // The rest follow the three, newest first, Jim's card among them with
    // his whole text behind its own button.
    await expect(homePage.references.quotes.getByRole("strong")).toHaveText([
      "Sushant Gupta",
      "David Puttock",
      "John Burrows",
      "Meena Yuvaraj",
      "Venkat Nagadasari",
      "Karthikeyan Palanivel",
      "Oskar Wielanowski",
      "Jim Grinsfelder",
      "Dawid Kwasnik",
    ]);
    const jim = homePage.references.card("Jim Grinsfelder");
    // His card pulls his write-ups, the concrete line of his; his closing
    // line waits in his full text.
    await expect(
      jim.getByText(
        "His write-ups included everything needed to reproduce the conditions and defects he was reporting.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      jim.getByText(jimsClosingLine, { exact: true }).filter({ visible: true }),
    ).toHaveCount(0);
    await homePage.references.readMore("Jim Grinsfelder").click();
    await expect(
      jim.getByText(
        "Working with Szymon is a pleasure. He is thoughtful and thorough.",
        { exact: false },
      ),
    ).toBeVisible();

    // Where each came from, in words at the card's foot, so screen readers
    // and search engines read it too: Sushant's and David's came by email,
    // the others are on LinkedIn.
    await expect(
      sushant.getByText("Sent by email", { exact: true }),
    ).toBeVisible();
    await expect(
      homePage.references
        .card("David Puttock")
        .getByText("Sent by email", { exact: true }),
    ).toBeVisible();
    await expect(
      jim.getByText("Posted on LinkedIn", { exact: true }),
    ).toBeVisible();
    // No icon is left, and no stray "@" anywhere in the section's text,
    // hidden cards included: the email icon drew its at-sign as a
    // character, which search engines and reader views saw after the date.
    await expect(
      homePage.references.root.locator("svg[data-source]"),
    ).toHaveCount(0);
    await expect(homePage.references.root).not.toContainText("@");

    await button.click();
    await expect(homePage.references.quotes).toHaveCount(3);
    await expect(button).toHaveText("Show all references");
  });

  test("keeps all nine, in full, in the HTML from the server", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();

    // Dawid's is the last card, hidden until "Show all": still there for
    // search engines and AI tools, its whole text included.
    expect(html).toContain("Dawid Kwasnik");
    expect(html).toContain(
      "Szymon is committed to his tasks and always tries to get to the bottom of the issues.",
    );
    // And the rest of Sushant's, behind his card's button.
    expect(html).toContain(sushantsOpening);
  });

  test("opens one card's full text from the keyboard, its key words marked", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    const sushant = homePage.references.card("Sushant Gupta");
    const toggle = homePage.references.readMore("Sushant Gupta");
    const pullQuote = sushant.getByText(sushantsPullQuote, { exact: true });
    const opening = sushant.getByText(sushantsOpening);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toHaveAccessibleDescription("Sushant Gupta");
    // aria-controls names the full text inside this card: the block that
    // holds its first paragraph.
    await expect(toggle).toHaveAttribute(
      "aria-controls",
      "recommendation-sushant-gupta-full",
    );
    await expect(opening.locator("..")).toHaveAttribute(
      "id",
      "recommendation-sushant-gupta-full",
    );
    await expect(opening).toBeHidden();

    await toggle.focus();
    await page.keyboard.press("Enter");

    const close = homePage.references.showLess("Sushant Gupta");
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(close).toBeFocused();
    await expect(opening).toBeVisible();
    await expect(pullQuote).toBeHidden();
    await expect(homePage.references.marked("Sushant Gupta")).toHaveText(
      "edge-case scenarios that others overlooked",
    );
    await expect(homePage.references.marked("Sushant Gupta")).toBeVisible();
    // Only this card opened.
    await expect(homePage.references.readMore("David Puttock")).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await page.keyboard.press("Space");
    await expect(homePage.references.readMore("Sushant Gupta")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(pullQuote).toBeVisible();
    await expect(opening).toBeHidden();
  });

  test("shows the rest from the keyboard and moves focus to the first of them", async ({
    page,
    homePage,
    browserName,
  }) => {
    await homePage.goto();

    const button = homePage.references.showAll;
    await button.focus();
    await page.keyboard.press("Enter");

    await expect(homePage.references.quotes).toHaveCount(9);
    // Focus goes to the first card revealed, so the next Tab reaches its
    // button rather than the footer.
    await expect(homePage.references.card("Meena Yuvaraj")).toBeFocused();
    // Safari's Tab skips buttons unless "Press Tab to highlight each item"
    // is on in its settings; Option+Tab reaches them (the Safari workflow,
    // 2026-12-02).
    await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
    await expect(homePage.references.readMore("Meena Yuvaraj")).toBeFocused();

    // Closing folds the six away above the button, and brings the button
    // back into the window rather than leaving it scrolled off the top.
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(homePage.references.quotes).toHaveCount(3);
    await expect(button).toBeFocused();
    await expect(button).toBeInViewport();
  });

  test("closing a long card brings its button back into the window @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    await homePage.references.readMore("Sushant Gupta").click();
    const close = homePage.references.showLess("Sushant Gupta");
    // At the end of a long text, on a phone, the card's top is far above.
    await close.scrollIntoViewIfNeeded();
    await close.click();

    await expect(
      homePage.references.readMore("Sushant Gupta"),
    ).toBeInViewport();
  });

  test("sets the title over a row of three, as tall as each other until one opens, the button under them @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();

    const box = async (name: string) =>
      (await homePage.references.card(name).boundingBox())!;
    const buttonTop = async (name: string) =>
      (await homePage.references.readMore(name).boundingBox())!.y;

    const heading = (await homePage.references.title.boundingBox())!;
    const [sushant, david, john] = [
      await box("Sushant Gupta"),
      await box("David Puttock"),
      await box("John Burrows"),
    ];
    const button = (await homePage.references.showAll.boundingBox())!;
    // The title above the row, the button under it, all on one left edge,
    // as on the rest of the page.
    expect(heading.y + heading.height).toBeLessThanOrEqual(sushant.y);
    expect(button.y).toBeGreaterThanOrEqual(sushant.y + sushant.height);
    expect(Math.abs(heading.x - sushant.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(button.x - sushant.x)).toBeLessThanOrEqual(1);
    // The month on the right of the name, on the same line.
    const name = (await homePage.references
      .card("Sushant Gupta")
      .getByText("Sushant Gupta", { exact: true })
      .boundingBox())!;
    const month = (await homePage.references
      .card("Sushant Gupta")
      .getByText("Nov ’26", { exact: true })
      .boundingBox())!;
    expect(month.x).toBeGreaterThan(name.x + name.width);
    expect(month.y).toBeLessThan(name.y + name.height);
    expect(
      Math.abs(month.x + month.width - (sushant.x + sushant.width - 32)),
    ).toBeLessThanOrEqual(1);
    // At the card's foot, the source on the right of "Read more", on the
    // same line, on the card's right edge.
    const more = (await homePage.references
      .readMore("Sushant Gupta")
      .boundingBox())!;
    const source = (await homePage.references
      .card("Sushant Gupta")
      .getByText("Sent by email", { exact: true })
      .boundingBox())!;
    expect(source.x).toBeGreaterThan(more.x + more.width);
    expect(source.y).toBeGreaterThanOrEqual(more.y);
    expect(source.y + source.height).toBeLessThanOrEqual(more.y + more.height);
    expect(
      Math.abs(source.x + source.width - (sushant.x + sushant.width - 32)),
    ).toBeLessThanOrEqual(1);
    // Three side by side, their tops level, as tall as each other, their
    // buttons level, however long each pull-quote is.
    expect(david.x).toBeGreaterThan(sushant.x + sushant.width);
    expect(john.x).toBeGreaterThan(david.x + david.width);
    for (const other of [david, john]) {
      expect(Math.abs(other.y - sushant.y)).toBeLessThanOrEqual(1);
      expect(Math.abs(other.height - sushant.height)).toBeLessThanOrEqual(1);
    }
    const level = await buttonTop("Sushant Gupta");
    for (const name of ["David Puttock", "John Burrows"]) {
      expect(Math.abs((await buttonTop(name)) - level)).toBeLessThanOrEqual(1);
    }

    await homePage.references.readMore("David Puttock").click();

    // David's grows; the two beside it keep their own height rather than
    // stretching into empty cards.
    await expect
      .poll(async () => (await box("David Puttock")).height)
      .toBeGreaterThan(david.height + 100);
    expect((await box("Sushant Gupta")).height).toBeLessThanOrEqual(
      sushant.height + 1,
    );
    expect((await box("John Burrows")).height).toBeLessThanOrEqual(
      john.height + 1,
    );
  });

  test("stacks the title, the cards and the button in one column @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    const heading = (await homePage.references.title.boundingBox())!;
    const sushant = (await homePage.references
      .card("Sushant Gupta")
      .boundingBox())!;
    const david = (await homePage.references
      .card("David Puttock")
      .boundingBox())!;
    const button = (await homePage.references.showAll.boundingBox())!;
    expect(sushant.y).toBeGreaterThanOrEqual(heading.y + heading.height);
    expect(david.x).toBeCloseTo(sushant.x, 0);
    expect(david.y).toBeGreaterThanOrEqual(sushant.y + sushant.height);
    // One left edge for the title, the cards and the button.
    expect(Math.abs(heading.x - sushant.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(button.x - sushant.x)).toBeLessThanOrEqual(1);
  });

  test("keeps the full text to a readable line length", async ({
    homePage,
  }) => {
    await homePage.goto();

    await homePage.references.readMore("Sushant Gupta").click();
    const paragraph = homePage.references
      .card("Sushant Gupta")
      .getByText(sushantsOpening);

    await expect(paragraph).toHaveCSS("max-width", /px$/);
    const { maxWidth, chars } = await paragraph.evaluate((element) => {
      // 70ch: seventy of the font's "0" wide, measured in its own font.
      const probe = document.createElement("span");
      probe.textContent = "0".repeat(70);
      probe.style.font = getComputedStyle(element).font;
      // On one line, however narrow the window: wrapped, the probe
      // measured the phone's width rather than seventy characters.
      probe.style.whiteSpace = "nowrap";
      document.body.append(probe);
      const width = probe.getBoundingClientRect().width;
      probe.remove();
      return {
        maxWidth: parseFloat(getComputedStyle(element).maxWidth),
        chars: width,
      };
    });
    expect(maxWidth).toBeCloseTo(chars, -1);
  });

  test("sets the cards apart from the band by their colour alone, in both themes", async ({
    homePage,
  }) => {
    await homePage.goto();

    const sushant = homePage.references.card("Sushant Gupta");
    const name = sushant.getByText("Sushant Gupta", { exact: true });
    const phrase = homePage.references.marked("Sushant Gupta");
    const marked = homePage.references.titleMark;
    await homePage.references.readMore("Sushant Gupta").click();

    // Light: white cards on the plum-tinted band, rounded, with no border;
    // the title's marked words in the olive, with no marker behind them.
    await expect(homePage.references.root).toHaveCSS(
      "background-color",
      SURFACE,
    );
    await expect(sushant).toHaveCSS("background-color", WHITE);
    await expect(sushant).toHaveCSS("border-top-left-radius", "24px");
    await expect(sushant).toHaveCSS("border-top-width", "0px");
    await expect(marked).toHaveCSS("color", OLIVE);
    await expect(marked).toHaveCSS("background-color", TRANSPARENT);
    // Who wrote it, in the headings' Plum Noir: it is not a link, and no
    // longer wears a link's colour.
    await expect(name).toHaveCSS("color", PLUM_NOIR);
    // The key phrase on a pale Wasabi marker.
    await expect(phrase).toHaveCSS("background-color", "rgb(238, 243, 201)");

    await homePage.footer.themeSwitch.click();
    // Dark: the card colour on a band one step up from the page, a
    // see-through Wasabi marker, and Wasabi for the title's words.
    await expect(homePage.references.root).toHaveCSS(
      "background-color",
      NIGHT_BAND,
    );
    await expect(sushant).toHaveCSS("background-color", NIGHT_CARD);
    await expect(sushant).toHaveCSS("border-top-width", "0px");
    await expect(marked).toHaveCSS("color", WASABI);
    await expect(name).toHaveCSS("color", NIGHT_TEXT);
    await expect(phrase).toHaveCSS(
      "background-color",
      "rgba(217, 228, 54, 0.22)",
    );
  });

  test("fades in only the cards it reveals, never on load", async ({
    homePage,
  }) => {
    await homePage.goto();

    // The three shown from the start are there from the first paint: no
    // animation on them, so the build's copy never moves.
    for (const name of ["Sushant Gupta", "David Puttock", "John Burrows"]) {
      await expect(homePage.references.card(name)).toHaveCSS(
        "animation-name",
        "none",
      );
    }

    await homePage.references.showAll.click();
    // The six arrive: each fades in as it appears.
    for (const name of ["Meena Yuvaraj", "Jim Grinsfelder", "Dawid Kwasnik"]) {
      await expect(homePage.references.card(name)).not.toHaveCSS(
        "animation-name",
        "none",
      );
    }
  });

  test("shows the six at once with reduced motion", async ({
    page,
    homePage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await homePage.goto();

    await homePage.references.showAll.click();
    await expect(homePage.references.quotes).toHaveCount(9);
    for (const name of ["Meena Yuvaraj", "Jim Grinsfelder", "Dawid Kwasnik"]) {
      await expect(homePage.references.card(name)).toHaveCSS(
        "animation-name",
        "none",
      );
    }
  });

  test.describe("on a tablet", () => {
    // Between a phone and the row of three: one column of cards with room
    // beside it.
    test.use({ viewport: { width: 820, height: 1100 } });

    test("centres the column of cards where there is room, the button on its edge @desktop", async ({
      homePage,
    }) => {
      await homePage.goto();

      const heading = (await homePage.references.title.boundingBox())!;
      const list = (await homePage.references.list.boundingBox())!;
      const button = (await homePage.references.showAll.boundingBox())!;
      // The content's edges: the title starts on the left one, the gutters
      // are equal.
      const contentRight = (await homePage.contentWidth()) - heading.x;

      // One column, no wider than 640px, centred in the content.
      expect(list.width).toBeLessThanOrEqual(640);
      expect(
        Math.abs(list.x - heading.x - (contentRight - (list.x + list.width))),
      ).toBeLessThanOrEqual(1);
      const sushant = (await homePage.references
        .card("Sushant Gupta")
        .boundingBox())!;
      const david = (await homePage.references
        .card("David Puttock")
        .boundingBox())!;
      expect(Math.abs(david.x - sushant.x)).toBeLessThanOrEqual(1);
      // The button keeps to the column's left edge.
      expect(Math.abs(button.x - list.x)).toBeLessThanOrEqual(1);
    });
  });

  // Since 2026-12-02 a card grows to its full text and shrinks back, rather
  // than jumping. The page's animations are frozen for a moment, through
  // Chrome's own tools, so the card can be caught at the start of each.
  test("grows a card to its full text, and back, rather than jumping @chromium @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const david = homePage.references.card("David Puttock");
    const height = async () => (await david.boundingBox())!.height;
    const changing = () =>
      david.evaluate((item) =>
        item
          .getAnimations()
          .some(
            (animation) =>
              animation instanceof CSSTransition &&
              animation.transitionProperty === "height",
          ),
      );
    const closed = await height();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Animation.enable");

    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
    await homePage.references.readMore("David Puttock").click();
    // Caught at the start: growing, and still as tall as it was.
    await expect.poll(changing).toBe(true);
    expect(Math.abs((await height()) - closed)).toBeLessThanOrEqual(1);
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await expect.poll(height).toBeGreaterThan(closed + 100);
    await expect.poll(changing).toBe(false);
    const open = await height();

    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
    await homePage.references.showLess("David Puttock").click();
    await expect.poll(changing).toBe(true);
    expect(Math.abs((await height()) - open)).toBeLessThanOrEqual(1);
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await expect.poll(height).toBeLessThanOrEqual(closed + 1);
  });
});
