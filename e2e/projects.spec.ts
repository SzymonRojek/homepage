import { test, expect, pageErrors } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  PLUM_NOIR,
  OLIVE,
  WASABI,
  NIGHT,
  NIGHT_CARD,
  NIGHT_TEXT,
} from "./data/colours";
import { HOMEPAGE, HOMEPAGE_CARD } from "./pages/Projects";

// The section holds this site's card alone since 2026-12-11, when Talent
// Outreach, the featured card, left the page. The card takes its theme's
// testing block: the olive in the light theme, Wasabi in the dark one
// (since 2026-11-30).

test.describe("Projects", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("opens with the big line and the intro", async ({ homePage }) => {
    const section = homePage.projects.root;
    // Two lines, one under the other.
    const first = section.getByText("Built in my own time", { exact: true });
    const second = section.getByText("Tested on every push", {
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
    await expect(first).toHaveCSS("background-color", TRANSPARENT);
    await expect(second).toHaveCSS("background-color", TRANSPARENT);
    // No element inside a sentence, so no word can wear a look of its own.
    await expect(first.locator("*")).toHaveCount(0);
    await expect(second.locator("*")).toHaveCount(0);
    await expect(section).toContainText(
      "Its case study has two sides: how I built it, and how I proved it works.",
    );

    // Dark: the theme's near-white ink and Wasabi itself, which reads on the
    // dark plum page.
    await homePage.footer.themeSwitch.click();
    await expect(first).toHaveCSS("color", NIGHT_TEXT);
    await expect(second).toHaveCSS("color", WASABI);
    await expect(first).toHaveCSS("background-color", TRANSPARENT);
    await expect(second).toHaveCSS("background-color", TRANSPARENT);
  });

  test("puts the site's card on the olive across the row, with its CI gates", async ({
    homePage,
  }) => {
    const cards = homePage.projects.cards;
    const site = homePage.projects.siteCard;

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
    // Across the row at every width (since 2026-12-08, when the cards
    // stood one under the other; it stands alone since 2026-12-11).
    const listBox = (await cards.boundingBox())!;
    const siteBox = (await site.boundingBox())!;
    expect(Math.round(siteBox.width)).toBe(Math.round(listBox.width));
    // A circle of a deeper olive (#3D5510) in the card's bottom-right
    // corner (2026-11-30), drawn in the card's own background, from its
    // border box, so it runs to the card's rounded outer edge: as a
    // pseudo-element it was clipped inside the 2px border, and a strip of
    // the card's colour showed round it as a line. A closed card's border
    // is transparent for the same reason. 90px, 60px on phones.
    await expect(site).toHaveCSS("background-origin", "border-box");
    await expect(site).toHaveCSS("border-top-color", TRANSPARENT);
    await expect(site).toHaveCSS(
      "background-image",
      /^radial-gradient\(.*rgb\(61, 85, 16\) (89|59)\.5px, rgba\(0, 0, 0, 0\) (90|60)px\)$/,
    );
    // The CI gates on the card.
    await expect(
      site.getByRole("list", { name: /CI gates, all passing$/ }),
    ).toBeVisible();
  });

  // The "Case study" button turns a clear step away under the pointer, in
  // both themes (the user, 2026-11-30; until then it did not change at all
  // in the light theme, and Wasabi only lightened a shade): white with Plum
  // Noir words.
  test("the Case study button turns a clear step away under the pointer @desktop", async ({
    page,
    homePage,
  }) => {
    const toggle = homePage.projects.siteCard.getByRole("button", {
      name: "Case study",
    });

    const turnTo = async (background: string, text: string) => {
      await expect(toggle).not.toHaveCSS("background-color", background);
      await toggle.hover();
      await expect(toggle).toHaveCSS("background-color", background);
      await expect(toggle).toHaveCSS("color", text);
      await page.mouse.move(0, 0);
    };

    await turnTo(WHITE, PLUM_NOIR);
    await homePage.footer.themeSwitch.click();
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    await turnTo(WHITE, PLUM_NOIR);
  });

  test("gives the card buttons in its own colours, in both themes", async ({
    homePage,
  }) => {
    const site = homePage.projects.siteCard;

    // Each theme has its own dark block and ink since 2026-11-30: the
    // colour the card's button takes, and the words on the white "Code"
    // link.
    const look = async (block: string, ink: string) => {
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

    await look(PLUM_NOIR, PLUM_NOIR);
    await homePage.footer.themeSwitch.click();
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    await expect(site).toHaveCSS("background-color", WASABI);
    await look(NIGHT_CARD, PLUM_NOIR);
  });

  test("an open card wears its accent as a border", async ({ homePage }) => {
    const site = homePage.projects.siteCard;

    // Closed, the card's border is transparent, so it shows no edge and its
    // corner circle runs to the rim. Open, it is Plum Noir on the olive.
    const none = TRANSPARENT;
    await expect(site).toHaveCSS("border-top-width", "2px");
    await expect(site).toHaveCSS("border-top-color", none);

    const toggle = site.getByRole("button", { name: "Case study" });
    await toggle.click();
    await expect(site).toHaveCSS("border-top-color", PLUM_NOIR);

    // Closed again, the border goes back.
    await toggle.click();
    await expect(site).toHaveCSS("border-top-color", none);
  });

  test("shows the site's one case-study card, closed", async ({ homePage }) => {
    const cards = homePage.projects.cards;

    // One card, the site's: Talent Outreach left the page on 2026-12-11.
    await expect(cards.getByRole("heading", { level: 3 })).toHaveText([
      HOMEPAGE_CARD,
    ]);
    await expect(homePage.projects.caseStudyButtons).toHaveCount(1);
    // No pictures on the card: the screenshots went with Talent Outreach.
    await expect(cards.getByRole("img")).toHaveCount(0);
    await expect(homePage.projects.caseStudies).toHaveCount(0);
    await expect(homePage.projects.viewSwitch).toHaveCount(0);
    await expect(homePage.projects.testProjects).toHaveCount(0);
    await expect(homePage.projects.otherProjects).toHaveCount(0);
  });

  test("the case study is in the page's HTML while closed", async ({
    homePage,
    request,
  }) => {
    // What search engines and AI tools read, without clicking anything.
    const html = await (await request.get("/")).text();

    expect(html).toContain("A static React app with no API calls at runtime");
    // Nothing of Talent Outreach is left for them to find.
    expect(html).not.toContain("Talent Outreach");
    await expect(homePage.projects.caseStudies).toHaveCount(0);
  });

  test("the card links to the code, and has no demo", async ({ homePage }) => {
    const card = homePage.projects.siteCard;

    await expect(card).not.toContainText("homepage ·");
    const caseStudy = await homePage.projects.openCaseStudy(HOMEPAGE);
    await expect(caseStudy).not.toContainText("homepage ·");
    await expect(card.getByRole("link", { name: "Code" })).toHaveAttribute(
      "href",
      "https://github.com/SzymonRojek/homepage",
    );
    await expect(card.getByRole("link", { name: "Demo" })).toHaveCount(0);
  });

  test("opens the case study and closes it @smoke", async ({
    page,
    homePage,
  }) => {
    const homepage = await homePage.projects.openCaseStudy(HOMEPAGE);

    await test.step("opens below the card and takes focus", async () => {
      await expect(homepage).toBeVisible();
      await expect(homepage).toBeFocused();
      await expect(homepage).toBeInViewport();
      await expect(page).toHaveURL(/#case-study-homepage$/);
    });

    await test.step("closes from its card", async () => {
      await homePage.projects.openCaseStudyButton.click();
      await expect(homePage.projects.caseStudies).toHaveCount(0);
      await expect(page).toHaveURL(/#projects$/);
    });
  });

  test("a link can open one case study", async ({ homePage }) => {
    await homePage.goto("./#case-study-homepage");

    const homepage = homePage.projects.caseStudy(HOMEPAGE);
    await expect(homepage).toBeVisible();
    await expect(homepage).toBeInViewport();
    await expect(homePage.projects.caseStudies).toHaveCount(1);
  });

  // Talent Outreach left the page on 2026-12-11, and old CVs and search
  // results may still link to its case study: the page opens with nothing
  // open, and nothing breaks.
  test("an old link to Talent Outreach opens no case study", async ({
    page,
    homePage,
  }) => {
    const errors = pageErrors(page);

    for (const address of [
      "#case-study-talent-outreach",
      "#case-study-talent-outreach-developer",
    ]) {
      await test.step(address, async () => {
        // Followed from the open page, then loaded on a visit of its own.
        await homePage.goto(`./${address}`);
        await page.reload();
        // The app has taken over the build's copy, so it has read the
        // address.
        await expect(homePage.head.prerenderedStyles).toHaveCount(0);
        await expect(
          homePage.projects.cards.getByRole("heading", { level: 3 }),
        ).toHaveText([HOMEPAGE_CARD]);
        await expect(homePage.projects.caseStudyButtons).toHaveAttribute(
          "aria-expanded",
          "false",
        );
        await expect(homePage.projects.openCaseStudyButton).toHaveCount(0);
        await expect(homePage.projects.caseStudies).toHaveCount(0);
      });
    }
    expect(errors).toEqual([]);
  });

  test("the technical details close from their end, back at its toggle", async ({
    homePage,
  }) => {
    const caseStudy = await homePage.projects.openCaseStudy(HOMEPAGE);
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

  test("the technical details open with every part", async ({ homePage }) => {
    const caseStudy = await homePage.projects.openCaseStudy(HOMEPAGE);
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
    ).toHaveCount(10);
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

  test("the case study shows how it was built and how it was tested", async ({
    homePage,
  }) => {
    const caseStudy = await homePage.projects.openCaseStudy(HOMEPAGE);

    await expect(
      caseStudy.getByRole("heading", { level: 4 }).filter({
        hasText: /^How I/,
      }),
    ).toHaveText(["How I proved it works", "How I built it"]);
    await expect(homePage.projects.viewSwitch).toHaveCount(0);

    await expect(
      caseStudy.getByRole("heading", { name: "How I built it" }),
    ).toBeVisible();
    await expect(
      caseStudy.getByRole("heading", { name: "How I proved it works" }),
    ).toBeVisible();
    await expect(
      caseStudy.getByRole("list", { name: "Automation view stack" }),
    ).toContainText("Playwright");
    await expect(
      caseStudy.getByRole("list", { name: "Developer view stack" }),
    ).toContainText("Redux Toolkit");
  });

  test("a CV link opens the case study at the developer side", async ({
    homePage,
  }) => {
    await homePage.goto("./#case-study-homepage-developer");

    await expect(homePage.projects.caseStudy(HOMEPAGE)).toBeVisible();
    await expect(
      homePage.projects.side("case-study-homepage-developer"),
    ).toBeInViewport();
  });

  test("the homepage tester view shows the CI pipeline with live status", async ({
    homePage,
  }) => {
    const caseStudy = await homePage.projects.openCaseStudy(HOMEPAGE);
    const checks = caseStudy
      .getByRole("list", { name: "CI checks" })
      .getByRole("listitem");

    await expect(checks).toHaveCount(6);
    await expect(checks.filter({ hasText: "Lighthouse budgets" })).toHaveCount(
      1,
    );
    await expect(checks.filter({ hasText: "Dependabot" })).toHaveCount(1);
    await expect(
      caseStudy.getByText(
        "Every check passes → deploy to GitHub Pages → smoke tests on the live site",
      ),
    ).toBeVisible();
    await expect(
      caseStudy.getByRole("link", { name: "CI status" }),
    ).toHaveAttribute("href", /actions\/workflows\/ci\.yml$/);
    await expect(
      caseStudy.getByRole("link", { name: "Read the test strategy" }),
    ).toHaveAttribute("href", /\/blob\/main\/docs\/test-strategy\.md$/);
  });

  test("the site's gates tick as the card comes into view @desktop", async ({
    page,
    homePage,
  }) => {
    const gates = homePage.projects.gatesRun;

    // Below the screen, they wait: empty rings.
    await expect(gates).toHaveAttribute("data-state", "waiting");
    await homePage.projects.cards.scrollIntoViewIfNeeded();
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
      TRANSPARENT,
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
  });

  test("with reduced motion every gate shows at once", async ({
    page,
    homePage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();

    const gates = homePage.projects.gates;

    await expect(homePage.projects.gatesRun).not.toHaveAttribute("data-state");
    // All passed, in the olive card's own colours: white words, each tick
    // olive on a white disc, and the deploy line white too.
    await expect(gates).toHaveCSS("color", WHITE);
    const tick = gates.getByRole("listitem").first().getByText("✓");
    await expect(tick).toHaveCSS("background-color", WHITE);
    await expect(tick).toHaveCSS("color", OLIVE);
    await expect(tick).toHaveCSS("border-top-left-radius", "50%");
    await expect(
      homePage.projects.gatesRun.getByText("Deploy to GitHub Pages"),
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
  });

  test("renders without loading or error states", async ({ homePage }) => {
    // The noGithubApi fixture also fails this test if the page calls GitHub.
    // One "Case study" button for the one card.
    await expect(homePage.projects.caseStudyButtons).toHaveCount(1);
    await expect(homePage.projects.loadingState).toHaveCount(0);
    await expect(homePage.projects.errorState).toHaveCount(0);
  });
});
