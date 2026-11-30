import type { Page } from "@playwright/test";
import { test, expect, themeSwitch } from "./fixtures";

const references = (page: Page) =>
  page.getByRole("region", { name: "References" });

// The quote the section opens on: the one figure with an opening
// quotation mark of its own.
const lead = (page: Page) =>
  references(page)
    .getByRole("figure")
    .filter({ has: page.getByText("“", { exact: true }) });

// The cards a visitor can see: getByRole leaves out the hidden ones.
const quotes = (page: Page) =>
  page
    .getByRole("list", { name: "Recommendations from colleagues" })
    .getByRole("listitem");

const card = (page: Page, name: string) =>
  quotes(page).filter({ hasText: name });

const readMore = (page: Page, name: string) =>
  card(page, name).getByRole("button", {
    name: `Read what ${name.split(" ")[0]} wrote`,
  });

const showAll = (page: Page) =>
  references(page).getByRole("button", {
    name: /^Show (all|fewer) references$/,
  });

const jimsWords =
  "I'd gladly work with him in the future and you will be fortunate if you get to work with him.";
const sushantsPullQuote =
  "He regularly identified complex defects and edge-case scenarios that others overlooked, helping to improve solution quality and reduce delivery risk.";
const sushantsOpening =
  "I am pleased to recommend Szymon Rojek, whom I have worked with for approximately three and a half years.";

test.describe("Recommendations", () => {
  test("leads with Jim's words, then three cards, then the rest on request, his card among them", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }).last(),
    ).toHaveText("References");
    // No big line (removed 2026-11-30): the section opens on the lead.
    await expect(references(page).getByText(/In the words of/)).toHaveCount(0);
    // The lead: his words, signed with his name and job, and no button.
    // Set as a person's words: between real quotation marks, the
    // apostrophe curly, in a book face in italic, no word in colour.
    const words = lead(page).getByRole("blockquote");
    await expect(words).toHaveText(`“${jimsWords.replace("'", "’")}”`);
    await expect(words.getByRole("paragraph")).toHaveCSS(
      "font-style",
      "italic",
    );
    await expect(words.getByRole("paragraph")).toHaveCSS(
      "font-family",
      /^"Iowan Old Style"/,
    );
    await expect(words.locator("mark")).toHaveCount(0);
    await expect(lead(page).getByRole("strong")).toHaveText("Jim Grinsfelder");
    await expect(lead(page)).toContainText(
      "Senior Database Engineer at Equiniti",
    );
    await expect(lead(page).getByRole("button")).toHaveCount(0);
    // Three cards under it, newest first; the rest wait behind the button.
    await expect(quotes(page).getByRole("strong")).toHaveText([
      "Sushant Gupta",
      "David Puttock",
      "John Burrows",
    ]);
    // A card: who and their words, with no topic label and no line on how
    // they know me (both dropped on 2026-11-30).
    const sushant = card(page, "Sushant Gupta");
    await expect(sushant.getByRole("figure")).toContainText(
      "Sushant GuptaStaff Solution Architect at Equiniti",
    );
    await expect(
      sushant.getByText(sushantsPullQuote, { exact: true }),
    ).toBeVisible();
    await expect(references(page).getByText("Edge cases & risk")).toHaveCount(
      0,
    );

    const button = showAll(page);
    await expect(button).toHaveText("Show all references");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(button).toHaveText("Show fewer references");
    // The rest follow the three, newest first, Jim's card among them with
    // his whole text behind its own button.
    await expect(quotes(page).getByRole("strong")).toHaveText([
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
    const jim = card(page, "Jim Grinsfelder");
    // His card pulls another line of his, so the lead's words never show
    // twice: the lead's sentence is in his full text alone, still hidden.
    await expect(
      jim.getByText(
        "His write-ups included everything needed to reproduce the conditions and defects he was reporting.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(
      jim.getByText(jimsWords, { exact: true }).filter({ visible: true }),
    ).toHaveCount(0);
    await readMore(page, "Jim Grinsfelder").click();
    await expect(
      jim.getByText(
        "Working with Szymon is a pleasure. He is thoughtful and thorough.",
        { exact: false },
      ),
    ).toBeVisible();

    // Theirs came by email, so their marks are the at-sign, not LinkedIn.
    await expect(sushant.locator("svg[data-source]")).toHaveAttribute(
      "data-source",
      "email",
    );
    await expect(
      card(page, "David Puttock").locator("svg[data-source]"),
    ).toHaveAttribute("data-source", "email");
    await expect(jim.locator("svg[data-source]")).toHaveAttribute(
      "data-source",
      "linkedin",
    );
    await expect(lead(page).locator("svg[data-source]")).toHaveAttribute(
      "data-source",
      "linkedin",
    );
    // The at-sign is cut out of each tile by a mask of that card's own, so
    // the two email cards never share an id and both tiles are drawn.
    const maskIds = await quotes(page)
      .locator("mask")
      .evaluateAll((masks) => masks.map((mask) => mask.id));
    expect(new Set(maskIds).size).toBe(2);

    await button.click();
    await expect(quotes(page)).toHaveCount(3);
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
  }) => {
    await page.goto("./");

    const sushant = card(page, "Sushant Gupta");
    const toggle = readMore(page, "Sushant Gupta");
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

    const close = sushant.getByRole("button", { name: "Show less" });
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(close).toBeFocused();
    await expect(opening).toBeVisible();
    await expect(pullQuote).toBeHidden();
    await expect(sushant.locator("mark")).toHaveText(
      "edge-case scenarios that others overlooked",
    );
    await expect(sushant.locator("mark")).toBeVisible();
    // Only this card opened.
    await expect(readMore(page, "David Puttock")).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await page.keyboard.press("Space");
    await expect(readMore(page, "Sushant Gupta")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(pullQuote).toBeVisible();
    await expect(opening).toBeHidden();
  });

  test("shows the rest from the keyboard and moves focus to the first of them", async ({
    page,
  }) => {
    await page.goto("./");

    const button = showAll(page);
    await button.focus();
    await page.keyboard.press("Enter");

    await expect(quotes(page)).toHaveCount(9);
    // Focus goes to the first card revealed, so the next Tab reaches its
    // button rather than the footer.
    await expect(card(page, "Meena Yuvaraj")).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(readMore(page, "Meena Yuvaraj")).toBeFocused();

    // Closing folds the six away above the button, and brings the button
    // back into the window rather than leaving it scrolled off the top.
    await button.focus();
    await page.keyboard.press("Enter");
    await expect(quotes(page)).toHaveCount(3);
    await expect(button).toBeFocused();
    await expect(button).toBeInViewport();
  });

  test("closing a long card brings its button back into the window @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    const sushant = card(page, "Sushant Gupta");
    await readMore(page, "Sushant Gupta").click();
    const close = sushant.getByRole("button", { name: "Show less" });
    // At the end of a long text, on a phone, the card's top is far above.
    await close.scrollIntoViewIfNeeded();
    await close.click();

    await expect(readMore(page, "Sushant Gupta")).toBeInViewport();
  });

  test("centres the lead over a row of three, as tall as each other until one opens, the button under them @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    const box = async (name: string) => (await card(page, name).boundingBox())!;
    const buttonTop = async (name: string) =>
      (await readMore(page, name).boundingBox())!.y;

    const quote = (await lead(page).boundingBox())!;
    const [sushant, david, john] = [
      await box("Sushant Gupta"),
      await box("David Puttock"),
      await box("John Burrows"),
    ];
    const button = (await showAll(page).boundingBox())!;
    // The lead above the row, wider than any one card; the button under it.
    expect(quote.y + quote.height).toBeLessThanOrEqual(sushant.y);
    expect(quote.width).toBeGreaterThan(sushant.width * 2);
    expect(button.y).toBeGreaterThanOrEqual(sushant.y + sushant.height);
    // The quote centred over the row (the user, 2026-11-30), its words
    // and signature alike; the cards and the button on the left edge.
    const row = { x: sushant.x, width: john.x + john.width - sushant.x };
    expect(
      Math.abs(quote.x + quote.width / 2 - (row.x + row.width / 2)),
    ).toBeLessThanOrEqual(1);
    await expect(lead(page)).toHaveCSS("text-align", "center");
    expect(Math.abs(button.x - sushant.x)).toBeLessThanOrEqual(1);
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

    await readMore(page, "David Puttock").click();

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

  test("stacks the lead, the cards and the button in one column @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    const quote = (await lead(page).boundingBox())!;
    const sushant = (await card(page, "Sushant Gupta").boundingBox())!;
    const david = (await card(page, "David Puttock").boundingBox())!;
    const button = (await showAll(page).boundingBox())!;
    expect(sushant.y).toBeGreaterThanOrEqual(quote.y + quote.height);
    expect(david.x).toBeCloseTo(sushant.x, 0);
    expect(david.y).toBeGreaterThanOrEqual(sushant.y + sushant.height);
    // One left edge for the lead, the cards and the button.
    expect(Math.abs(quote.x - sushant.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(button.x - sushant.x)).toBeLessThanOrEqual(1);
  });

  test("keeps the full text to a readable line length", async ({ page }) => {
    await page.goto("./");

    await readMore(page, "Sushant Gupta").click();
    const paragraph = card(page, "Sushant Gupta").getByText(sushantsOpening);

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

  test("sets the cards apart from the band by their colour alone, the lead on the band itself, in both themes", async ({
    page,
  }) => {
    await page.goto("./");

    const sushant = card(page, "Sushant Gupta");
    const name = sushant.getByText("Sushant Gupta", { exact: true });
    const phrase = sushant.locator("mark");
    const openingMark = lead(page).getByText("“", { exact: true });
    await readMore(page, "Sushant Gupta").click();

    // Light: white cards on the lavender band, rounded, with no border; the
    // lead with no card at all, its quotation mark in the brand blue.
    await expect(references(page)).toHaveCSS(
      "background-color",
      "rgb(238, 240, 255)",
    );
    await expect(sushant).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(sushant).toHaveCSS("border-top-left-radius", "24px");
    await expect(sushant).toHaveCSS("border-top-width", "0px");
    await expect(lead(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(openingMark).toHaveCSS("color", "rgb(75, 102, 254)");
    await expect(lead(page).getByRole("paragraph")).toHaveCSS(
      "color",
      "rgb(0, 28, 74)",
    );
    // Who wrote it, in the headings' navy: it is not a link, and no longer
    // wears a link's colour.
    await expect(name).toHaveCSS("color", "rgb(0, 28, 74)");
    // The key phrase on a pale mint marker.
    await expect(phrase).toHaveCSS("background-color", "rgb(194, 253, 238)");

    await themeSwitch(page).click();
    // Dark: the card colour on a band one step up from the page, a
    // see-through mint marker, and the soft blue for the quotation mark.
    await expect(references(page)).toHaveCSS(
      "background-color",
      "rgb(18, 29, 87)",
    );
    await expect(sushant).toHaveCSS("background-color", "rgb(27, 41, 112)");
    await expect(sushant).toHaveCSS("border-top-width", "0px");
    await expect(lead(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(openingMark).toHaveCSS("color", "rgb(117, 138, 254)");
    await expect(name).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(phrase).toHaveCSS(
      "background-color",
      "rgba(101, 251, 210, 0.24)",
    );
  });

  test("fades in only the cards it reveals, never on load", async ({
    page,
  }) => {
    await page.goto("./");

    // The three shown from the start are there from the first paint: no
    // animation on them, so the build's copy never moves.
    for (const name of ["Sushant Gupta", "David Puttock", "John Burrows"]) {
      await expect(card(page, name)).toHaveCSS("animation-name", "none");
    }

    await showAll(page).click();
    // The six arrive: each fades in as it appears.
    for (const name of ["Meena Yuvaraj", "Jim Grinsfelder", "Dawid Kwasnik"]) {
      await expect(card(page, name)).not.toHaveCSS("animation-name", "none");
    }
  });

  test("shows the six at once with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");

    await showAll(page).click();
    await expect(quotes(page)).toHaveCount(9);
    for (const name of ["Meena Yuvaraj", "Jim Grinsfelder", "Dawid Kwasnik"]) {
      await expect(card(page, name)).toHaveCSS("animation-name", "none");
    }
  });

  test.describe("on a tablet", () => {
    // Between a phone and the row of three: one column of cards with room
    // beside it.
    test.use({ viewport: { width: 820, height: 1100 } });

    test("centres the quote and the column of cards on one line, the button on the column's edge @desktop", async ({
      page,
    }) => {
      await page.goto("./");

      const quote = (await lead(page).boundingBox())!;
      const list = (await page
        .getByRole("list", { name: "Recommendations from colleagues" })
        .boundingBox())!;
      const button = (await showAll(page).boundingBox())!;
      const centre = (box: { x: number; width: number }) =>
        box.x + box.width / 2;

      // One column, no wider than 640px, centred under the centred quote.
      expect(list.width).toBeLessThanOrEqual(640);
      await expect(lead(page)).toHaveCSS("text-align", "center");
      expect(Math.abs(centre(list) - centre(quote))).toBeLessThanOrEqual(1);
      const sushant = (await card(page, "Sushant Gupta").boundingBox())!;
      const david = (await card(page, "David Puttock").boundingBox())!;
      expect(Math.abs(david.x - sushant.x)).toBeLessThanOrEqual(1);
      // The button keeps to the column's left edge.
      expect(Math.abs(button.x - list.x)).toBeLessThanOrEqual(1);
    });
  });
});
