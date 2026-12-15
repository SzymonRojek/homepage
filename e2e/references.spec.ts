import { test, expect, pageErrors } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  PAGE,
  PLUM_NOIR,
  OLIVE,
  WASABI,
  NIGHT,
  NIGHT_CARD,
  NIGHT_TEXT,
} from "./data/colours";

// The accent a step darker, which the card's button takes under the
// pointer (primaryHover, #3D5510): this spec is the only one that reads it.
const OLIVE_DARK = "rgb(61, 85, 16)";

const jimsClosingLine =
  "I'd gladly work with him in the future and you will be fortunate if you get to work with him.";
const sushantsPullQuote =
  "He regularly identified complex defects and edge-case scenarios that others overlooked, helping to improve solution quality and reduce delivery risk.";
const sushantsOpening =
  "I am pleased to recommend Szymon Rojek, whom I have worked with for approximately three and a half years.";

// The section left the homepage on 2026-12-13, and the old address still
// has to land somewhere sensible: a stale "#references" from a CV, a share
// or a search result opens the homepage at the top, with nothing broken.
test("the homepage does not hold the section any more", async ({
  page,
  homePage,
  referencesPage,
}) => {
  const errors = pageErrors(page);
  await homePage.goto("./#references");

  await expect(referencesPage.references.root).toHaveCount(0);
  await expect(referencesPage.references.quotes).toHaveCount(0);
  await expect(homePage.hero.heading).toBeInViewport();
  expect(errors).toEqual([]);
});

test.describe("References", () => {
  test("opens on the heading and its lead, then all nine cards @smoke", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    // The page's own heading, its last words in the accent: how many wrote,
    // and that every word is theirs. The section's off-screen name under
    // it, and no small line over it (both the user's, 2026-12-13).
    await expect(referencesPage.heading).toHaveText(
      "Nine colleagues, in their own words",
    );
    await expect(referencesPage.headingMark).toHaveText("in their own words");
    await expect(
      referencesPage.main.getByRole("heading", { level: 2 }),
    ).toHaveText("References");
    // That name is for screen readers, search engines and the address
    // `#references`, not a line on screen: it is clipped to a pixel, as
    // every section's name is, and it is the only "References" in the body,
    // since the small line over the heading went on 2026-12-13.
    const named = referencesPage.main.getByText("References", { exact: true });
    await expect(named).toHaveCount(1);
    expect(
      await named.evaluate((element) => {
        const { width, height } = element.getBoundingClientRect();
        return { width, height, clip: getComputedStyle(element).clipPath };
      }),
    ).toEqual({ width: 1, height: 1, clip: "inset(50%)" });
    // One line under it: who wrote them, with no count in it. One short
    // sentence since 2026-12-15, at the user's word, when the heading moved
    // onto the photograph.
    await expect(referencesPage.lead).toHaveText(
      "Test engineers, SQL developers, solution architects and database engineers wrote these.",
    );
    await expect(
      referencesPage.references.root.getByText("“", { exact: true }),
    ).toHaveCount(0);
    // A card: who and their words, with no topic label and no line on how
    // they know me (both dropped on 2026-11-30).
    const sushant = referencesPage.references.card("Sushant Gupta");
    await expect(sushant.getByRole("figure")).toContainText(
      "Staff Solution Architect at Equiniti",
    );
    await expect(
      sushant.getByText(sushantsPullQuote, { exact: true }),
    ).toBeVisible();
    await expect(
      referencesPage.references.root.getByText("Edge cases & risk"),
    ).toHaveCount(0);
    // All nine from the first paint: the three that lead, then the rest,
    // newest first, Jim's among them with his whole text behind its own
    // button. Nothing is held back ("Show all references" went with the
    // move to this page).
    await expect(
      referencesPage.references.root.getByRole("button", {
        name: /references$/,
      }),
    ).toHaveCount(0);
    await expect(
      referencesPage.references.quotes.getByRole("strong"),
    ).toHaveText([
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
    const jim = referencesPage.references.card("Jim Grinsfelder");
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
    await referencesPage.references.readMore("Jim Grinsfelder").click();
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
      referencesPage.references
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
      referencesPage.references.root.locator("svg[data-source]"),
    ).toHaveCount(0);
    await expect(referencesPage.references.root).not.toContainText("@");
  });

  // The page opens on a photograph since 2026-12-15, after terraquest.co.uk
  // (the user): the picture fills the band, a Plum Noir veil lies over it,
  // heaviest where the words are, and the heading stands on it in white.
  // The veil is the whole of those words' contrast, since what is under
  // them is a photograph: axe reports text over a picture as "needs
  // review" and never as a failure, so these are the assertions that hold
  // it, together with the places the words sit.
  test("opens on a photograph, the heading in white over it @smoke", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    await expect(referencesPage.photo).toBeVisible();
    // It is the page's largest paint, so it waits for nothing: never lazy,
    // and asked for first, as the homepage's portrait is.
    await expect(referencesPage.photo).toHaveAttribute("fetchpriority", "high");
    await expect(referencesPage.photo).not.toHaveAttribute("loading", "lazy");
    // The picture fills the band it opens, rather than sitting in a column
    // of its own: the words stand over it.
    expect(await referencesPage.photo.boundingBox()).toEqual(
      await referencesPage.band.boundingBox(),
    );
    await expect(referencesPage.heading).toHaveCSS("color", WHITE);
    await expect(referencesPage.lead).toHaveCSS("color", WHITE);
    // The band ends in the wave as every other page's opening does, but
    // from inside the band, so the picture runs on behind the swell: its
    // strip carries no colour of its own.
    await expect(referencesPage.wave("photo")).toBeVisible();
    await expect(referencesPage.wave("photo")).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
  });

  // Where the words sit on the picture, both at the user's word on
  // 2026-12-15: set in from the page's column, so they read as a hero and
  // not as a section's first line, and centred between the header's foot
  // and the wave. The band's two paddings are the bar and the wave plus the
  // same breathing, so the gap above the words and the gap below them are
  // one number: measuring both is what says the centring holds.
  test("sets the words in from the column and centres them in the band @desktop", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    const cards = (await referencesPage.references
      .card("Sushant Gupta")
      .boundingBox())!;
    const heading = (await referencesPage.heading.boundingBox())!;
    const lead = (await referencesPage.lead.boundingBox())!;

    // The desktop project is 1280px wide, where the indent is 5.5vw on top
    // of the gutter the cards below stand on.
    expect(Math.round(heading.x - cards.x)).toBe(70);
    expect(Math.round(lead.x - cards.x)).toBe(70);

    const bar = (await referencesPage.topBar.strip.boundingBox())!;
    const wave = (await referencesPage.wave("photo").boundingBox())!;
    const above = heading.y - (bar.y + bar.height);
    const below = wave.y - (lead.y + lead.height);
    expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
    // Centred, not sitting at the top of the band as they did until then.
    expect(above).toBeGreaterThan(80);
  });

  // The bar has no fill at the top of the page, where it stands on the
  // photograph, so its own words take the dark-block colours there; the
  // moment it fills, at the first step down, they are the heading ink they
  // are on every other page. Both halves matter: a white link on the
  // filled strip would be unreadable. @desktop, since below 992px the
  // links live in the closed menu panel and opening it fills the bar, so
  // this state has no link on screen to read there; the wordmark over a
  // photograph is covered on the homepage, in theme.spec.ts.
  test("whitens the header's words on the photograph, and only there @desktop", async ({
    page,
    referencesPage,
  }) => {
    await referencesPage.goto();

    const skills = referencesPage.topBar.link("Skills");
    await expect(skills).toHaveCSS("color", WHITE);
    await expect(referencesPage.topBar.strip).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );

    // Down the page and a little back up, which brings the bar back filled.
    await page.mouse.wheel(0, 700);
    await page.mouse.wheel(0, -120);

    await expect(referencesPage.topBar.strip).not.toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
    await expect(skills).toHaveCSS("color", PLUM_NOIR);
  });

  test("keeps all nine, in full, in the HTML from the server", async ({
    request,
  }) => {
    const html = await (await request.get("/references/")).text();

    // Dawid's is the last card: there for search engines and AI tools,
    // its whole text included, which waits behind the card's own button.
    expect(html).toContain("Dawid Kwasnik");
    expect(html).toContain(
      "Szymon is committed to his tasks and always tries to get to the bottom of the issues.",
    );
    // And the rest of Sushant's, behind his card's button.
    expect(html).toContain(sushantsOpening);
  });

  test("opens one card's full text from the keyboard, its key words marked", async ({
    page,
    referencesPage,
  }) => {
    await referencesPage.goto();

    const sushant = referencesPage.references.card("Sushant Gupta");
    const toggle = referencesPage.references.readMore("Sushant Gupta");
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

    const close = referencesPage.references.showLess("Sushant Gupta");
    await expect(close).toHaveAttribute("aria-expanded", "true");
    await expect(close).toBeFocused();
    await expect(opening).toBeVisible();
    await expect(pullQuote).toBeHidden();
    await expect(referencesPage.references.marked("Sushant Gupta")).toHaveText(
      "edge-case scenarios that others overlooked",
    );
    await expect(
      referencesPage.references.marked("Sushant Gupta"),
    ).toBeVisible();
    // Only this card opened.
    await expect(
      referencesPage.references.readMore("David Puttock"),
    ).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Space");
    await expect(
      referencesPage.references.readMore("Sushant Gupta"),
    ).toHaveAttribute("aria-expanded", "false");
    await expect(pullQuote).toBeVisible();
    await expect(opening).toBeHidden();
  });

  // The whole card opens and closes it, not its button alone (the user,
  // 2026-12-13), and the pointer's hand says so.
  test("opens and closes a card from a click anywhere on it", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    const meena = referencesPage.references.card("Meena Yuvaraj");
    const toggle = referencesPage.references.readMore("Meena Yuvaraj");
    await expect(meena).toHaveCSS("cursor", "pointer");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    // Its byline, well away from the button at its foot.
    await meena.getByText("Meena Yuvaraj", { exact: true }).click();

    await expect(
      referencesPage.references.showLess("Meena Yuvaraj"),
    ).toHaveAttribute("aria-expanded", "true");
    await expect(
      referencesPage.references.marked("Meena Yuvaraj"),
    ).toBeVisible();
    // Only this card: a press is the card's own.
    await expect(
      referencesPage.references.readMore("Venkat Nagadasari"),
    ).toHaveAttribute("aria-expanded", "false");

    await meena.getByText("Meena Yuvaraj", { exact: true }).click();

    await expect(
      referencesPage.references.readMore("Meena Yuvaraj"),
    ).toHaveAttribute("aria-expanded", "false");
  });

  // A click on the button reaches the card too; if both acted, the card
  // would open and shut in the same breath.
  test("counts a press on the button once, not twice", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    await referencesPage.references.readMore("Meena Yuvaraj").click();

    await expect(
      referencesPage.references.showLess("Meena Yuvaraj"),
    ).toHaveAttribute("aria-expanded", "true");
  });

  // Someone dragging across a sentence to copy it is not pressing the card.
  test("leaves a card closed when the click ends a text selection", async ({
    page,
    referencesPage,
  }) => {
    await referencesPage.goto();

    const quote = referencesPage.references
      .card("Meena Yuvaraj")
      .getByText("Meena", { exact: false })
      .first();
    // The selection is set, not dragged. Playwright's Firefox cannot
    // drag-select text: a single long move, and then a three-move drag,
    // each selected nothing there (2026-12-13, 2026-12-14), so the test
    // failed on its own setup line and the guard below never ran in Gecko.
    // What this test is for is the page's guard — a click that lands on a
    // selection must not toggle the card — and not the browser's ability to
    // make a selection with a mouse. A Range over the quote's contents, so
    // it holds whatever the card nests inside it.
    await quote.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
    });

    await expect(
      page.evaluate(() => window.getSelection()?.toString()),
    ).resolves.not.toBe("");
    // A dispatched click, not click(): a real one sends mousedown first,
    // which collapses the selection before the handler reads it, so the
    // card would toggle and the test would prove nothing.
    await referencesPage.references
      .card("Meena Yuvaraj")
      .dispatchEvent("click");
    await expect(
      referencesPage.references.readMore("Meena Yuvaraj"),
    ).toHaveAttribute("aria-expanded", "false");
  });

  test("closing a long card brings its button back into the window @mobile", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    await referencesPage.references.readMore("Sushant Gupta").click();
    const close = referencesPage.references.showLess("Sushant Gupta");
    // At the end of a long text, on a phone, the card's top is far above.
    await close.scrollIntoViewIfNeeded();
    await close.click();

    await expect(
      referencesPage.references.readMore("Sushant Gupta"),
    ).toBeInViewport();
  });

  test("sets the heading over rows of three, as tall as each other until one opens @desktop", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    const box = async (name: string) =>
      (await referencesPage.references.card(name).boundingBox())!;
    const buttonTop = async (name: string) =>
      (await referencesPage.references.readMore(name).boundingBox())!.y;

    const heading = (await referencesPage.heading.boundingBox())!;
    const [sushant, david, john] = [
      await box("Sushant Gupta"),
      await box("David Puttock"),
      await box("John Burrows"),
    ];
    // The page's heading above the first row. Its left edge is the cards'
    // plus the hero's indent since 2026-12-15, which the test above holds.
    expect(heading.y + heading.height).toBeLessThanOrEqual(sushant.y);
    // The month on the right of the name, on the same line.
    const name = (await referencesPage.references
      .card("Sushant Gupta")
      .getByText("Sushant Gupta", { exact: true })
      .boundingBox())!;
    const month = (await referencesPage.references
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
    const more = (await referencesPage.references
      .readMore("Sushant Gupta")
      .boundingBox())!;
    const source = (await referencesPage.references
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

    await referencesPage.references.readMore("David Puttock").click();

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

  test("stacks the heading and the cards in one column @mobile", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    const heading = (await referencesPage.heading.boundingBox())!;
    const sushant = (await referencesPage.references
      .card("Sushant Gupta")
      .boundingBox())!;
    const david = (await referencesPage.references
      .card("David Puttock")
      .boundingBox())!;
    expect(sushant.y).toBeGreaterThanOrEqual(heading.y + heading.height);
    expect(david.x).toBeCloseTo(sushant.x, 0);
    expect(david.y).toBeGreaterThanOrEqual(sushant.y + sushant.height);
    // One left edge for the heading and the cards: the hero's indent is for
    // screens from 992px, and a phone keeps the words where they were.
    expect(Math.abs(heading.x - sushant.x)).toBeLessThanOrEqual(1);
  });

  test("keeps the full text to a readable line length", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    await referencesPage.references.readMore("Sushant Gupta").click();
    const paragraph = referencesPage.references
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

  // No band since 2026-12-13, at the user's word: the cards stand on the
  // page's own colour, parted from it by a shadow (How I test's own relief)
  // rather than by a block of colour under them.
  test("raises the cards off the page's own colour, in both themes", async ({
    page,
    referencesPage,
  }) => {
    await referencesPage.goto();

    const sushant = referencesPage.references.card("Sushant Gupta");
    const name = sushant.getByText("Sushant Gupta", { exact: true });
    const phrase = referencesPage.references.marked("Sushant Gupta");
    const marked = referencesPage.headingMark;
    await referencesPage.references.readMore("Sushant Gupta").click();
    // Off the card again: under the pointer it wears the higher relief,
    // and what this measures is how a card rests on the page.
    await page.mouse.move(0, 0);

    // Light: white cards on the off-white page, rounded, with no border and
    // no band behind them; the heading's marked words in the olive, with no
    // marker behind them.
    await expect(referencesPage.references.root).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
    await expect(referencesPage.body).toHaveCSS("background-color", PAGE);
    await expect(sushant).toHaveCSS("background-color", WHITE);
    await expect(sushant).toHaveCSS("border-top-left-radius", "24px");
    await expect(sushant).toHaveCSS("border-top-width", "0px");
    // A shadow stands in for the band: a close one, a far one and a lit
    // top, as How I test's stages have (story.raise).
    await expect(sushant).toHaveCSS(
      "box-shadow",
      "rgba(30, 18, 24, 0.08) 0px 2px 4px 0px, rgba(30, 18, 24, 0.12) 0px 10px 24px 0px, rgb(255, 255, 255) 0px 1px 0px 0px inset",
    );
    // Wasabi, not the light theme's olive: since 2026-12-15 the heading
    // stands on the photograph's Plum Noir veil, a dark block, where the
    // olive is 2.97:1. It was OLIVE here while the heading sat on the
    // hero's light band.
    await expect(marked).toHaveCSS("color", WASABI);
    await expect(marked).toHaveCSS("background-color", TRANSPARENT);
    // Who wrote it, in the headings' Plum Noir: it is not a link, and no
    // longer wears a link's colour.
    await expect(name).toHaveCSS("color", PLUM_NOIR);
    // The key phrase on a pale Wasabi marker.
    await expect(phrase).toHaveCSS("background-color", "rgb(238, 243, 201)");

    await referencesPage.footer.themeSwitch.click();
    // Dark: the card colour a step up from the page, which carries the
    // cards here, a see-through Wasabi marker, and Wasabi for the heading's
    // words.
    await expect(referencesPage.body).toHaveCSS("background-color", NIGHT);
    await expect(sushant).toHaveCSS("background-color", NIGHT_CARD);
    await expect(sushant).toHaveCSS("border-top-width", "0px");
    await expect(marked).toHaveCSS("color", WASABI);
    await expect(name).toHaveCSS("color", NIGHT_TEXT);
    await expect(phrase).toHaveCSS(
      "background-color",
      "rgba(217, 228, 54, 0.22)",
    );
  });

  // The whole card is the control, so the whole card answers under the
  // pointer (the user, 2026-12-15): its words grow a little and its button
  // takes the hover colour, with a line fading in under the words.
  test("grows a card's words and lights its button under the pointer @desktop", async ({
    page,
    referencesPage,
  }) => {
    await referencesPage.goto();

    const words = referencesPage.references.words("Sushant Gupta");
    const more = referencesPage.references.readMore("Sushant Gupta");

    // At rest: the words at their own size, the button in the link colour,
    // its underline there but invisible, so only its colour has to change.
    await expect(words).toHaveCSS("transform", "none");
    await expect(more).toHaveCSS("color", OLIVE);
    await expect(more).toHaveCSS("text-decoration-line", "underline");
    await expect(more).toHaveCSS("text-decoration-color", TRANSPARENT);

    // The pointer on the byline, at the other end of the card from its
    // button: anywhere on the card answers, not the button alone.
    await referencesPage.references
      .card("Sushant Gupta")
      .getByText("Sushant Gupta", { exact: true })
      .hover();

    await expect(words).toHaveCSS(
      "transform",
      "matrix(1.02, 0, 0, 1.02, 0, 0)",
    );
    await expect(more).toHaveCSS("color", OLIVE_DARK);
    await expect(more).toHaveCSS("text-decoration-color", OLIVE_DARK);

    // Off the card, and both rest again.
    await page.mouse.move(0, 0);
    await expect(words).toHaveCSS("transform", "none");
    await expect(more).toHaveCSS("color", OLIVE);
    await expect(more).toHaveCSS("text-decoration-color", TRANSPARENT);
  });

  // Nothing on this page moves on load: all nine are there from the first
  // paint, so the build's copy is never redrawn. Only a full text, which
  // the visitor opens, fades in.
  test("fades in no card on load, only the text a card opens", async ({
    referencesPage,
  }) => {
    await referencesPage.goto();

    for (const name of ["Sushant Gupta", "Jim Grinsfelder", "Dawid Kwasnik"]) {
      await expect(referencesPage.references.card(name)).toHaveCSS(
        "animation-name",
        "none",
      );
    }

    await referencesPage.references.readMore("Dawid Kwasnik").click();
    const opened = referencesPage.references
      .card("Dawid Kwasnik")
      .getByText("Szymon is committed to his tasks", { exact: false });
    await expect(opened.locator("..")).not.toHaveCSS("animation-name", "none");
  });

  test("opens a card's text at once with reduced motion", async ({
    page,
    referencesPage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await referencesPage.goto();

    await referencesPage.references.readMore("Dawid Kwasnik").click();

    await expect(
      referencesPage.references
        .card("Dawid Kwasnik")
        .getByText("Szymon is committed to his tasks", { exact: false }),
    ).toHaveCSS("animation-name", "none");

    // Nor do a card's words grow under the pointer: text that jumps to a
    // new size is worse than text that does not answer at all.
    await referencesPage.references.card("Dawid Kwasnik").hover();
    await expect(referencesPage.references.words("Dawid Kwasnik")).toHaveCSS(
      "transform",
      "none",
    );
  });

  test.describe("on a tablet", () => {
    // Between a phone and the row of three: one column of cards with room
    // beside it.
    test.use({ viewport: { width: 820, height: 1100 } });

    test("centres the column of cards where there is room @desktop", async ({
      referencesPage,
    }) => {
      await referencesPage.goto();

      const heading = (await referencesPage.heading.boundingBox())!;
      const list = (await referencesPage.references.list.boundingBox())!;
      // The content's edges: the heading starts on the left one, the
      // gutters are equal.
      const contentRight = (await referencesPage.contentWidth()) - heading.x;

      // One column, no wider than 640px, centred in the content.
      expect(list.width).toBeLessThanOrEqual(640);
      expect(
        Math.abs(list.x - heading.x - (contentRight - (list.x + list.width))),
      ).toBeLessThanOrEqual(1);
      const sushant = (await referencesPage.references
        .card("Sushant Gupta")
        .boundingBox())!;
      const david = (await referencesPage.references
        .card("David Puttock")
        .boundingBox())!;
      expect(Math.abs(david.x - sushant.x)).toBeLessThanOrEqual(1);
    });
  });

  // Since 2026-12-02 a card grows to its full text and shrinks back, rather
  // than jumping. The page's animations are frozen for a moment, through
  // Chrome's own tools, so the card can be caught at the start of each.
  test("grows a card to its full text, and back, rather than jumping @chromium @desktop", async ({
    page,
    referencesPage,
  }) => {
    await referencesPage.goto();
    const david = referencesPage.references.card("David Puttock");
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
    await referencesPage.references.readMore("David Puttock").click();
    // Caught at the start: growing, and still as tall as it was.
    await expect.poll(changing).toBe(true);
    expect(Math.abs((await height()) - closed)).toBeLessThanOrEqual(1);
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await expect.poll(height).toBeGreaterThan(closed + 100);
    await expect.poll(changing).toBe(false);
    const open = await height();

    await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });
    await referencesPage.references.showLess("David Puttock").click();
    await expect.poll(changing).toBe(true);
    expect(Math.abs((await height()) - open)).toBeLessThanOrEqual(1);
    await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await expect.poll(height).toBeLessThanOrEqual(closed + 1);
  });
});
