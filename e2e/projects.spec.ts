import type { Page } from "@playwright/test";
import { test, expect, themeSwitch } from "./fixtures";

const TALENT = "Talent Outreach: job offers to the right candidates";
const HOMEPAGE = "This website: built and tested like a real product";
// Each card's own heading; its case study keeps the project's full title.
// Talent Outreach's is its name alone since 2026-12-08: the sentence under
// it says what it does.
const TALENT_CARD = "Talent Outreach";
const HOMEPAGE_CARD = "Nothing ships unless every gate passes.";
const cardHeading = (name: string) =>
  name === HOMEPAGE ? HOMEPAGE_CARD : name === TALENT ? TALENT_CARD : name;

// The colours of the two cards (src/core/App/theme.ts), as the browser
// reports them. Each theme has its own since 2026-11-30: Plum Noir and the
// olive in the light theme, the card colour and Wasabi in the dark one.
const WHITE = "rgb(255, 255, 255)";
const PLUM_NOIR = "rgb(30, 18, 24)";
const OLIVE = "rgb(77, 107, 20)";
const WASABI = "rgb(217, 228, 54)";
// The light bands' plum, the featured card's colour in the light theme
// since 2026-12-08.
const BAND = "rgb(237, 230, 234)";
const NIGHT = "rgb(34, 22, 29)";
const NIGHT_CARD = "rgb(63, 47, 57)";

// Experience and story cards are articles too, so case studies are looked for
// inside the Projects section only.
const caseStudies = (page: Page) =>
  page.getByRole("region", { name: "Projects" }).getByRole("article");

// Opens a case study from its card, as a visitor would.
const openCaseStudy = async (page: Page, name: string) => {
  await page
    .getByRole("list", { name: "Case studies" })
    .getByRole("listitem")
    .filter({
      has: page.getByRole("heading", { name: cardHeading(name), exact: true }),
    })
    .getByRole("button", { name: "Case study" })
    .click();
  return page.getByRole("article", { name });
};

test.describe("Projects", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("opens with the big line and the intro", async ({ page }) => {
    const section = page.getByRole("region", { name: "Projects" });
    // Two lines, one under the other.
    const first = section.getByText("Built in my own time", { exact: true });
    const second = section.getByText("Tested like production", {
      exact: true,
    });
    await expect(first).toBeVisible();
    expect((await second.boundingBox())!.y).toBeGreaterThan(
      (await first.boundingBox())!.y,
    );
    // Each sentence whole in its side's colour, the ink for code and the
    // accent for testing, with no word picked out and nothing behind it (the
    // user, 2026-11-30). Wasabi cannot be read on a light page, so the light
    // theme takes the olive.
    await expect(first).toHaveCSS("color", PLUM_NOIR);
    await expect(second).toHaveCSS("color", OLIVE);
    await expect(first).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(second).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    // No element inside a sentence, so no word can wear a look of its own.
    await expect(first.locator("*")).toHaveCount(0);
    await expect(second.locator("*")).toHaveCount(0);
    await expect(section).toContainText(
      "Each has two sides: how I built it, and how I proved it works.",
    );

    // Dark: the theme's near-white ink and Wasabi itself, which reads on the
    // dark plum page.
    await themeSwitch(page).click();
    await expect(first).toHaveCSS("color", "rgb(247, 244, 246)");
    await expect(second).toHaveCSS("color", WASABI);
    await expect(first).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(second).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("features Talent Outreach across the row, the site on the olive under it", async ({
    page,
  }) => {
    const cards = page
      .getByRole("list", { name: "Case studies" })
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 3 }) });
    const featured = cards.filter({ hasText: "Talent Outreach" });
    const site = cards.filter({ hasText: HOMEPAGE_CARD });

    await expect(cards.first()).toContainText("Full-stack app");
    // The featured card is light in the light theme since 2026-12-08 (it
    // was Plum Noir): the bands' plum with Plum Noir words.
    await expect(featured).toHaveCSS("background-color", BAND);
    await expect(featured.getByRole("heading", { level: 3 })).toHaveCSS(
      "color",
      PLUM_NOIR,
    );
    await expect(site).toContainText("The site you're on");
    await expect(site).toHaveCSS("background-color", OLIVE);
    await expect(site.getByRole("heading", { level: 3 })).toHaveCSS(
      "color",
      WHITE,
    );
    // Its tag is a small white label, no longer capitals, with Plum Noir
    // words (brand.onLight: white on white until 2026-11-30, when the
    // palette changed and the tag still took qa.onBlock).
    const tag = site.getByText("The site you're on", { exact: true });
    await expect(tag).toHaveCSS("background-color", WHITE);
    await expect(tag).toHaveCSS("color", PLUM_NOIR);
    await expect(tag).toHaveCSS("text-transform", "none");
    // The two stand one under the other across the row since 2026-12-08
    // (the user's pick "C"; side by side until then), at every width.
    const featuredBox = (await featured.boundingBox())!;
    const siteBox = (await site.boundingBox())!;
    expect(siteBox.y).toBeGreaterThan(featuredBox.y + featuredBox.height);
    expect(Math.round(siteBox.width)).toBe(Math.round(featuredBox.width));
    // A circle of a deeper olive (#3D5510) in the site card's bottom-right
    // corner (2026-11-30), drawn in the card's own background, from its
    // border box, so it runs to the card's rounded outer edge: as a
    // pseudo-element it was clipped inside the 2px border, and a strip of
    // the card's colour showed round it as a line. A closed card's border
    // is transparent for the same reason. 90px, 60px on phones. The
    // featured card's circles lie under its screenshots' corners since
    // 2026-12-08 (the tests of the screenshots check them).
    const TRANSPARENT = "rgba(0, 0, 0, 0)";
    for (const card of [featured, site]) {
      await expect(card).toHaveCSS("background-origin", "border-box");
      await expect(card).toHaveCSS("border-top-color", TRANSPARENT);
    }
    await expect(site).toHaveCSS(
      "background-image",
      /^radial-gradient\(.*rgb\(61, 85, 16\) (89|59)\.5px, rgba\(0, 0, 0, 0\) (90|60)px\)$/,
    );
    // Numbers on the featured card, the CI gates on the site's.
    await expect(
      featured.getByRole("list", { name: /in numbers$/ }).getByRole("listitem"),
    ).toHaveText(["200+ unit tests", "63 Playwright flows", "56 API checks"]);
    await expect(
      site.getByRole("list", { name: /CI gates, all passing$/ }),
    ).toBeVisible();
    await expect(featured).not.toContainText("live demo", {
      ignoreCase: true,
    });
  });

  // Each "Case study" button turns a clear step away under the pointer, in
  // both themes (the user, 2026-11-30; until then the site card's button
  // did not change at all in the light theme, and Wasabi only lightened a
  // shade): white with Plum Noir words, but for the light featured card's
  // olive button, which turns Plum Noir with white words (since 2026-12-08,
  // when that card went light and white would have barely shown on it).
  test("the Case study buttons turn a clear step away under the pointer @desktop", async ({
    page,
  }) => {
    const cards = page
      .getByRole("list", { name: "Case studies" })
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 3 }) });
    const toggles = [
      cards
        .filter({ hasText: "Talent Outreach" })
        .getByRole("button", { name: "Case study" }),
      cards
        .filter({ hasText: HOMEPAGE_CARD })
        .getByRole("button", { name: "Case study" }),
    ];

    const turnTo = async (looks: [background: string, text: string][]) => {
      for (const [index, toggle] of toggles.entries()) {
        const [background, text] = looks[index];
        await expect(toggle).not.toHaveCSS("background-color", background);
        await toggle.hover();
        await expect(toggle).toHaveCSS("background-color", background);
        await expect(toggle).toHaveCSS("color", text);
        await page.mouse.move(0, 0);
      }
    };

    await turnTo([
      [PLUM_NOIR, WHITE],
      [WHITE, PLUM_NOIR],
    ]);
    await themeSwitch(page).click();
    await expect(page.locator("body")).toHaveCSS("background-color", NIGHT);
    await turnTo([
      [WHITE, PLUM_NOIR],
      [WHITE, PLUM_NOIR],
    ]);
  });

  test("gives each card buttons in its own colours, in both themes", async ({
    page,
  }) => {
    const cards = page
      .getByRole("list", { name: "Case studies" })
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 3 }) });
    const featured = cards.filter({ hasText: "Talent Outreach" });
    const site = cards.filter({ hasText: HOMEPAGE_CARD });

    // Each theme has its own dark block and ink since 2026-11-30: the
    // colour the site card's button takes, and the words on the white
    // "Code" link. The featured card has its own colours (since
    // 2026-12-08): its accent button, and its links outlined in its words'
    // colour.
    const look = async (
      featuredLook: {
        accent: string;
        onAccent: string;
        words: string;
        edge: string;
      },
      block: string,
      ink: string,
    ) => {
      const featuredToggle = featured.getByRole("button", {
        name: "Case study",
      });
      await expect(featuredToggle).toHaveCSS(
        "background-color",
        featuredLook.accent,
      );
      await expect(featuredToggle).toHaveCSS("color", featuredLook.onAccent);
      const demo = featured.getByRole("link", { name: "Demo" });
      await expect(demo).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(demo).toHaveCSS("color", featuredLook.words);
      await expect(demo).toHaveCSS("border-top-color", featuredLook.edge);
      // On the accent card: the plum card's colour with white words, and
      // the link white with Plum Noir words and edge (brand.onLight).
      const siteToggle = site.getByRole("button", { name: "Case study" });
      await expect(siteToggle).toHaveCSS("background-color", block);
      await expect(siteToggle).toHaveCSS("color", WHITE);
      const code = site.getByRole("link", { name: "Code" });
      await expect(code).toHaveCSS("background-color", WHITE);
      await expect(code).toHaveCSS("color", ink);
      await expect(code).toHaveCSS("border-top-color", ink);
    };

    // Light: an olive button with white words on the light card, the links
    // outlined in Plum Noir.
    await look(
      {
        accent: OLIVE,
        onAccent: WHITE,
        words: PLUM_NOIR,
        edge: "rgba(30, 18, 24, 0.6)",
      },
      PLUM_NOIR,
      PLUM_NOIR,
    );
    await themeSwitch(page).click();
    await expect(page.locator("body")).toHaveCSS("background-color", NIGHT);
    await expect(featured).toHaveCSS("background-color", NIGHT_CARD);
    await expect(site).toHaveCSS("background-color", WASABI);
    // Dark: Wasabi with the page's colour on the card colour, the links
    // outlined in white.
    await look(
      {
        accent: WASABI,
        onAccent: NIGHT,
        words: WHITE,
        edge: "rgba(255, 255, 255, 0.6)",
      },
      NIGHT_CARD,
      PLUM_NOIR,
    );
  });

  test("an open card wears its accent as a border, and only that card", async ({
    page,
  }) => {
    const cards = page
      .getByRole("list", { name: "Case studies" })
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 3 }) });
    const featured = cards.filter({ hasText: "Talent Outreach" });
    const site = cards.filter({ hasText: HOMEPAGE_CARD });

    // Closed, a card's border is transparent, so it shows no edge and its
    // corner circle runs to the rim. Open, it is the olive on the featured
    // card (Wasabi in the dark theme) and Plum Noir on the olive one.
    const none = "rgba(0, 0, 0, 0)";
    await expect(featured).toHaveCSS("border-top-width", "2px");
    await expect(featured).toHaveCSS("border-top-color", none);
    await expect(site).toHaveCSS("border-top-color", none);

    await featured.getByRole("button", { name: "Case study" }).click();
    await expect(featured).toHaveCSS("border-top-color", OLIVE);
    await expect(site).toHaveCSS("border-top-color", none);

    // Only one is open at a time, so the first card's border goes back.
    await site.getByRole("button", { name: "Case study" }).click();
    await expect(site).toHaveCSS("border-top-color", PLUM_NOIR);
    await expect(featured).toHaveCSS("border-top-color", none);
  });

  test("shows two case-study cards, all closed", async ({ page }) => {
    const cards = page.getByRole("list", { name: "Case studies" });

    await expect(cards.getByRole("heading", { level: 3 })).toHaveText([
      TALENT_CARD,
      HOMEPAGE_CARD,
    ]);
    await expect(cards.getByRole("button", { name: "Case study" })).toHaveCount(
      2,
    );
    await expect(caseStudies(page)).toHaveCount(0);
    await expect(
      page.getByRole("group", { name: "View projects as" }),
    ).toHaveCount(0);
    await expect(page.getByRole("list", { name: "Test projects" })).toHaveCount(
      0,
    );
    await expect(
      page.getByRole("region", { name: "Other projects" }),
    ).toHaveCount(0);
  });

  test("both case studies are in the page's HTML while closed", async ({
    page,
    request,
  }) => {
    // What search engines and AI tools read, without clicking anything.
    const html = await (await request.get("/")).text();

    expect(html).toContain("Tested from a single function to the live app");
    expect(html).toContain(
      "A static React app with nothing that can fail for a visitor",
    );
    await expect(caseStudies(page)).toHaveCount(0);
  });

  test("a card links to the code and the live demo", async ({ page }) => {
    const card = page
      .getByRole("list", { name: "Case studies" })
      .getByRole("listitem")
      .filter({
        has: page.getByRole("heading", { name: TALENT_CARD, exact: true }),
      });

    await expect(card).not.toContainText("talent-outreach ·");
    const caseStudy = await openCaseStudy(page, TALENT);
    await expect(caseStudy).not.toContainText("talent-outreach ·");
    await expect(card.getByRole("link", { name: "Code" })).toHaveAttribute(
      "href",
      "https://github.com/SzymonRojek/talent-outreach",
    );
    await expect(card.getByRole("link", { name: "Demo" })).toHaveAttribute(
      "href",
      "https://talent-outreach.onrender.com/?utm_source=portfolio",
    );
    // The free host sleeps, so the card says so before anyone clicks.
    await expect(card).toContainText(
      "Hosted free, so the first load wakes the server: about 30 seconds.",
    );
  });

  // The running app at the foot of the featured card (the user's pick "C",
  // 2026-12-08): its dashboard on a desktop with the phone standing over
  // its right edge, both in the page's theme, fetched only as they near the
  // screen. Until then the card had no picture at all.
  test("shows the running app on a desktop and a phone, in the page's theme @desktop", async ({
    page,
  }) => {
    const cards = page.getByRole("list", { name: "Case studies" });
    const featured = cards.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: TALENT_CARD, exact: true }),
    });
    const desktop = cards.getByRole("img", {
      name: /^Talent Outreach's dashboard on a desktop: /,
    });
    const phone = cards.getByRole("img", {
      name: "Talent Outreach's dashboard on a phone",
    });

    // The featured card's two pictures, and none on the site's card.
    await expect(cards.getByRole("img")).toHaveCount(2);
    await expect(featured.getByRole("img")).toHaveCount(2);
    for (const image of [desktop, phone]) {
      await expect(image).toHaveAttribute("loading", "lazy");
    }
    await expect(desktop).toHaveAttribute("src", /talentOutreachDesktopLight/);
    await expect(phone).toHaveAttribute("src", /talentOutreachPhoneLight/);

    // Both arrive once the card is in view.
    await phone.scrollIntoViewIfNeeded();
    for (const image of [desktop, phone]) {
      await expect
        .poll(() =>
          image.evaluate((element: HTMLImageElement) => element.naturalWidth),
        )
        .toBeGreaterThan(0);
    }
    // The phone stands over the desktop's right edge, and the desktop runs
    // off the card's foot, cut by it.
    const card = (await featured.boundingBox())!;
    const onDesktop = (await desktop.boundingBox())!;
    const onPhone = (await phone.boundingBox())!;
    expect(onPhone.x).toBeLessThan(onDesktop.x + onDesktop.width);
    expect(onPhone.x + onPhone.width).toBeGreaterThan(
      onDesktop.x + onDesktop.width,
    );
    expect(onDesktop.y + onDesktop.height).toBeGreaterThan(
      card.y + card.height,
    );

    // Two olive circles under the pictures' corners, as under the hero's
    // photo (the user, 2026-12-08): a large one centred on the phone's
    // top-right corner and a small one on the desktop's top-left, drawn by
    // the stage, so the card's own background has none.
    await expect(featured).toHaveCSS("background-image", "none");
    const circles = await phone.locator("..").evaluate((stage) =>
      ["::before", "::after"].map((pseudo) => {
        const style = getComputedStyle(stage, pseudo);
        const box = stage.getBoundingClientRect();
        return {
          x: box.x + parseFloat(style.left),
          y: box.y + parseFloat(style.top),
          size: parseFloat(style.width),
          colour: style.backgroundColor,
        };
      }),
    );
    const [underPhone, underDesktop] = circles;
    expect(underPhone.colour).toBe(OLIVE);
    expect(underDesktop.colour).toBe(OLIVE);
    expect(Math.abs(underPhone.x - (onPhone.x + onPhone.width))).toBeLessThan(
      2,
    );
    expect(Math.abs(underPhone.y - onPhone.y)).toBeLessThan(2);
    expect(Math.abs(underDesktop.x - onDesktop.x)).toBeLessThan(2);
    expect(Math.abs(underDesktop.y - onDesktop.y)).toBeLessThan(2);
    expect(underPhone.size).toBeGreaterThan(underDesktop.size * 2);
    // Neither reaches the card's edge, where a strip of the card's colour
    // would show round it.
    expect(underPhone.x + underPhone.size / 2).toBeLessThan(
      card.x + card.width - 2,
    );
    expect(underDesktop.x - underDesktop.size / 2).toBeGreaterThan(card.x + 2);

    // A dark visitor sees the app in its dark theme.
    await themeSwitch(page).click();
    await expect(desktop).toHaveAttribute("src", /talentOutreachDesktopDark/);
    await expect(phone).toHaveAttribute("src", /talentOutreachPhoneDark/);
  });

  // On a phone the desktop screenshot could not be read, so the phone one
  // stands alone, as a window beside the numbers, under the sentence (the
  // first version put it last, small and centred, which the user did not
  // like).
  test("shows the app on a phone alone, beside the numbers, in the page's theme @mobile", async ({
    page,
  }) => {
    const cards = page.getByRole("list", { name: "Case studies" });
    const phone = cards.getByRole("img", {
      name: "Talent Outreach's dashboard on a phone",
    });
    const numbers = cards.getByRole("list", { name: /in numbers$/ });
    const featured = cards.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: TALENT_CARD, exact: true }),
    });

    await expect(cards.getByRole("img")).toHaveCount(1);
    // The card's own olive circle, 70px, back in its top-right corner.
    await expect(featured).toHaveCSS(
      "background-image",
      /^radial-gradient\(.*rgb\(77, 107, 20\) 69\.5px, rgba\(0, 0, 0, 0\) 70px\)$/,
    );
    const onPhone = (await phone.boundingBox())!;
    const beside = (await numbers.boundingBox())!;
    expect(onPhone.x + onPhone.width).toBeLessThan(beside.x);
    expect(onPhone.y).toBeLessThan(beside.y + beside.height);
    expect(beside.y).toBeLessThan(onPhone.y + onPhone.height);
    await expect(phone).toHaveAttribute("src", /talentOutreachPhoneLight/);
    await phone.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        phone.evaluate((element: HTMLImageElement) => element.naturalWidth),
      )
      .toBeGreaterThan(0);

    await themeSwitch(page).click();
    await expect(phone).toHaveAttribute("src", /talentOutreachPhoneDark/);
  });

  test("opens one case study at a time and closes it @smoke", async ({
    page,
  }) => {
    const talent = await openCaseStudy(page, TALENT);

    await test.step("opens below the cards and takes focus", async () => {
      await expect(talent).toBeVisible();
      await expect(talent).toBeFocused();
      await expect(talent).toBeInViewport();
      await expect(page).toHaveURL(/#case-study-talent-outreach$/);
    });

    await test.step("opening another closes the first", async () => {
      const homepage = await openCaseStudy(page, HOMEPAGE);
      await expect(homepage).toBeVisible();
      await expect(talent).toHaveCount(0);
      await expect(page).toHaveURL(/#case-study-homepage$/);
    });

    await test.step("closes from its card", async () => {
      await page
        .getByRole("button", { name: "Case study", expanded: true })
        .click();
      await expect(caseStudies(page)).toHaveCount(0);
      await expect(page).toHaveURL(/#projects$/);
    });
  });

  test("a link can open one case study", async ({ page }) => {
    await page.goto("./#case-study-homepage");

    const homepage = page.getByRole("article", { name: HOMEPAGE });
    await expect(homepage).toBeVisible();
    await expect(homepage).toBeInViewport();
    await expect(caseStudies(page)).toHaveCount(1);
  });

  test("the Talent Outreach case study tells how the problem was solved", async ({
    page,
  }) => {
    const story = (await openCaseStudy(page, TALENT)).getByRole("list", {
      name: "How I solved it",
    });

    await expect(story.getByRole("heading", { level: 4 })).toHaveText([
      "Brief",
      "Research",
      "Solution",
      "Value",
    ]);
    await expect(story).toContainText("keeps its candidates in a spreadsheet");
    // The brief stands in a soft box with no stripe down its left side (a
    // 4px accent border until 2026-11-30, removed at the user's word).
    await expect(
      story.getByText(/keeps its candidates in a spreadsheet/),
    ).toHaveCSS("border-left-width", "0px");
    const research = story.getByRole("table");
    await expect(research.getByRole("columnheader")).toHaveText([
      "Spreadsheet and Gmail",
      "My design",
    ]);
    await expect(research.getByRole("row")).toHaveCount(7);
    await expect(research).toContainText("skipped by default");
    await expect(story).toContainText("Not built yet: real delivery.");
  });

  test("the technical details close from their end, back at its toggle", async ({
    page,
  }) => {
    const caseStudy = await openCaseStudy(page, HOMEPAGE);
    const toggle = caseStudy.getByText("Technical details");
    await toggle.click();

    await caseStudy
      .getByRole("button", { name: "Close the technical details" })
      .click();

    await expect(
      caseStudy.getByRole("heading", { name: "Problem" }),
    ).toBeHidden();
    await expect(toggle).toBeFocused();
    await expect(toggle).toBeInViewport();
  });

  test("the technical details open with every part", async ({ page }) => {
    const caseStudy = await openCaseStudy(page, HOMEPAGE);
    await expect(
      caseStudy.getByRole("heading", { name: "Problem" }),
    ).toBeHidden();

    await caseStudy.getByText("Technical details").click();

    await expect(caseStudy.getByRole("heading", { level: 4 })).toHaveText([
      "Brief",
      "Research",
      "Solution",
      "Value",
      "How I proved it works",
      "How I built it",
      "Problem",
      "Constraints",
      "Architecture",
      "Key decisions and trade-offs",
      "Testing, performance, accessibility and security",
    ]);
    await expect(
      caseStudy.getByRole("list", { name: /^Delivery/ }).getByRole("listitem"),
    ).toHaveCount(9);
    await expect(
      caseStudy.getByRole("list", { name: /^Runtime/ }).getByRole("listitem"),
    ).toHaveCount(6);
    await expect(
      caseStudy
        .getByRole("region", { name: "Key decisions and trade-offs" })
        .getByRole("columnheader"),
    ).toHaveText(["Decision", "Why", "Trade-off"]);
    await expect(
      caseStudy.getByRole("rowheader", {
        name: "Static project data instead of the GitHub API",
      }),
    ).toBeVisible();
  });

  test("each case study shows how it was built and how it was tested", async ({
    page,
  }) => {
    const caseStudy = await openCaseStudy(page, TALENT);

    await expect(
      caseStudy.getByRole("heading", { level: 4 }).filter({
        hasText: /^How I/,
      }),
    ).toHaveText(["How I proved it works", "How I built it"]);
    await expect(
      page.getByRole("group", { name: "View projects as" }),
    ).toHaveCount(0);

    await expect(
      caseStudy.getByRole("heading", { name: "How I built it" }),
    ).toBeVisible();
    await expect(
      caseStudy.getByRole("heading", { name: "How I proved it works" }),
    ).toBeVisible();
    await expect(
      caseStudy.getByRole("list", { name: "Automation view stack" }),
    ).toContainText("Newman");
    await expect(
      caseStudy.getByRole("list", { name: "Developer view stack" }),
    ).toContainText("Express");
  });

  test("a CV link opens a case study at the developer side", async ({
    page,
  }) => {
    await page.goto("./#case-study-talent-outreach-developer");

    await expect(page.getByRole("article", { name: TALENT })).toBeVisible();
    await expect(
      page.locator("#case-study-talent-outreach-developer"),
    ).toBeInViewport();
  });

  test("the homepage tester view shows the CI pipeline with live status", async ({
    page,
  }) => {
    const caseStudy = await openCaseStudy(page, HOMEPAGE);
    const checks = caseStudy
      .getByRole("list", { name: "CI checks" })
      .getByRole("listitem");

    await expect(checks).toHaveCount(6);
    await expect(checks.filter({ hasText: "Lighthouse budgets" })).toHaveCount(
      1,
    );
    await expect(checks.filter({ hasText: "Dependabot" })).toHaveCount(1);
    await expect(
      caseStudy.getByText("Every check passes → deploy to GitHub Pages"),
    ).toBeVisible();
    await expect(
      caseStudy.getByRole("link", { name: "CI status" }),
    ).toHaveAttribute("href", /actions\/workflows\/ci\.yml$/);
  });

  test("the site's gates tick and the numbers count up as the cards come into view @desktop", async ({
    page,
  }) => {
    const gates = page
      .getByRole("list", { name: /CI gates, all passing$/ })
      .locator("..");
    const numbers = page
      .getByRole("list", { name: /in numbers$/ })
      .locator("strong");

    // Below the screen, they wait: empty rings, and numbers at zero.
    await expect(gates).toHaveAttribute("data-state", "waiting");
    await expect(numbers.first()).toHaveAttribute("data-shown", "0+");
    await page
      .getByRole("list", { name: "Case studies" })
      .scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 200);
    await expect(gates).toHaveAttribute("data-state", "running");

    // Frozen 1.3s into the run, part-way through the third gate (each
    // starts 0.5s after the one before and passes 0.4s after it starts, its
    // tick and time landing over 0.35s): the two before it have passed, it
    // is running, and the rest wait.
    await gates.evaluate((wrapper) => {
      for (const animation of wrapper.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = 1300;
      }
    });
    const gate = (name: string) =>
      gates.getByRole("listitem").filter({ hasText: name });
    const passed = gate("ESLint + Prettier + TypeScript");
    const running = gate("Vitest · 350+ tests · 90% coverage gate");
    const waiting = gate("Production build");
    await expect(passed.getByText("✓")).toHaveCSS("opacity", "1");
    // The running gate's ring is a spinner: one side open, its tick not
    // there yet. A waiting gate's ring is whole and faint.
    await expect(running.getByText("✓")).toHaveCSS("opacity", "0");
    await expect(running.getByTestId("gate-ring")).toHaveCSS(
      "border-right-color",
      "rgba(0, 0, 0, 0)",
    );
    await expect(running.getByTestId("gate-ring")).toHaveCSS(
      "border-top-color",
      WHITE,
    );
    await expect(waiting.getByText("✓")).toHaveCSS("opacity", "0");
    await expect(waiting.getByTestId("gate-ring")).toHaveCSS(
      "border-right-color",
      "rgba(255, 255, 255, 0.45)",
    );
    // A gate's time shows once it has passed, as a CI log gives it, not
    // before (the user, 2026-12-02).
    await expect(passed.getByText("~12s", { exact: true })).toHaveCSS(
      "opacity",
      "1",
    );
    await expect(running.getByText("~8s", { exact: true })).toHaveCSS(
      "opacity",
      "0",
    );
    await expect(waiting.getByText("~1s", { exact: true })).toHaveCSS(
      "opacity",
      "0",
    );
    // Let it finish.
    await gates.evaluate((wrapper) => {
      for (const animation of wrapper.getAnimations({ subtree: true })) {
        animation.finish();
      }
    });
    await expect(waiting.getByText("✓")).toHaveCSS("opacity", "1");
    await expect(waiting.getByText("~1s", { exact: true })).toHaveCSS(
      "opacity",
      "1",
    );
    // Counted to the end, the drawn numbers give way to the real ones.
    for (const number of await numbers.all()) {
      await expect(number).not.toHaveAttribute("data-shown");
    }
    await expect(numbers).toHaveText(["200+", "63", "56"]);
  });

  test("with reduced motion every gate and number shows at once", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();

    const gates = page.getByRole("list", { name: /CI gates, all passing$/ });
    const firstNumber = page
      .getByRole("list", { name: /in numbers$/ })
      .locator("strong")
      .first();

    await expect(gates.locator("..")).not.toHaveAttribute("data-state");
    await expect(firstNumber).not.toHaveAttribute("data-shown");
    // All passed, in the olive card's own colours: white words, each tick
    // olive on a white disc, and the deploy line white too.
    await expect(gates).toHaveCSS("color", WHITE);
    const tick = gates.getByRole("listitem").first().getByText("✓");
    await expect(tick).toHaveCSS("background-color", WHITE);
    await expect(tick).toHaveCSS("color", OLIVE);
    await expect(tick).toHaveCSS("border-top-left-radius", "50%");
    await expect(
      gates.locator("..").getByText("Deploy to GitHub Pages"),
    ).toHaveCSS("color", WHITE);
    // Beside each gate, about how long it takes on GitHub, in the order
    // ci.yml runs them, in the system's monospace (since 2026-12-02).
    const times = gates.getByText(/^(<1s|~\d+s|~\d+ min)$/);
    await expect(times).toHaveText([
      "<1s",
      "~12s",
      "~8s",
      "~1s",
      "~2 min",
      "~45s",
    ]);
    await expect(times.filter({ hasText: "~2 min" })).toHaveCSS(
      "font-family",
      /mono|Menlo|Consolas/i,
    );
    // A screen reader hears it in words.
    await expect(
      gates
        .getByRole("listitem")
        .filter({ hasText: "Playwright + axe" })
        .getByText(", about 2 minutes"),
    ).toBeAttached();
    // The numbers on the featured card are its accent: the olive here.
    await expect(firstNumber).toHaveCSS("color", OLIVE);
  });

  test("renders without loading or error states", async ({ page }) => {
    // The noGithubApi fixture also fails this test if the page calls GitHub.
    // One "Case study" button per card; the facts are list items too.
    await expect(
      page
        .getByRole("list", { name: "Case studies" })
        .getByRole("button", { name: "Case study" }),
    ).toHaveCount(2);
    await expect(page.getByText(/projects are loading/i)).toHaveCount(0);
    await expect(page.getByText(/something went wrong/i)).toHaveCount(0);
  });
});
