import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("has no serious accessibility violations", async ({
      page,
      homePage,
    }) => {
      // Four full axe scans (closed, each case study opened in full, then
      // every reference shown and opened): about 20 s alone, past the 30 s
      // limit on a busy machine.
      test.slow();
      await homePage.goto();
      await expect(homePage.projects.cards).toBeVisible();

      const scan = async () => {
        // The pointer off every control first, and two frames for the page
        // to notice: a click leaves it over the button it pressed, and as a
        // case study opens and the page shifts, it can land on a "Case
        // study" button whose colours then fade for 0.2 s, which axe caught
        // half-way (3.7:1) on 2026-12-02. The fade a hover starts is no
        // part of what this scan checks; the hover colours themselves are
        // in theme.test.ts.
        await page.mouse.move(0, 0);
        await page.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() => requestAnimationFrame(done)),
            ),
        );
        // Text still fading in (the site's CI gates tick in one by one as they
        // come into view) reads as too faint mid-way; axe checks it once in
        // place. An endless one would never finish, so it is left out (the
        // page has none since the top bar's pulsing dot went, 2026-11-29).
        await page.evaluate(() =>
          Promise.all(
            document
              .getAnimations()
              .filter(
                (animation) =>
                  animation.playState === "running" &&
                  animation.effect?.getTiming().iterations !== Infinity,
              )
              .map((animation) => animation.finished.catch(() => undefined)),
          ),
        );
        const { violations } = await new AxeBuilder({ page })
          // Label in Name (WCAG 2.5.3): a control's accessible name has to
          // contain the words on it, so a visitor who says "Let’s talk" reaches
          // the right one. axe calls the rule experimental and leaves it off
          // unless asked for, and it is the rule that would have caught the
          // footer button named "Email me" over an address.
          .options({
            rules: { "label-content-name-mismatch": { enabled: true } },
          })
          .analyze();
        return violations
          .filter(({ impact }) => impact === "serious" || impact === "critical")
          .map(({ id, help, nodes }) => ({
            id,
            help,
            targets: nodes.map(({ target }) => target.join(" ")),
          }));
      };

      // The page with every case study closed, then each one opened in full,
      // with every <details>, not only what is visible by default.
      const serious = await scan();
      // The button keeps its "Case study" label once open, so the count
      // stays the same and every case study gets scanned.
      const cards = homePage.projects.caseStudyButtons;

      for (let index = 0; index < (await cards.count()); index++) {
        await cards.nth(index).click();
        await page
          .locator("details")
          .evaluateAll((elements) =>
            elements.forEach((element) => element.setAttribute("open", "")),
          );
        serious.push(...(await scan()));
      }

      // The references with all nine shown and every card open: the full
      // texts, their marked words and the "Show less" buttons. The closed
      // state, the title and three cards with their pull-quotes, is in
      // the first scan.
      const references = homePage.references.root;
      await homePage.references.showAll.click();
      const readMore = references.getByRole("button", {
        name: "Read more",
      });
      await expect(readMore).toHaveCount(9);
      // Each click turns its button into "Show less", so the first left is
      // always the next one to open.
      for (let opened = 0; opened < 9; opened++) {
        await readMore.first().click();
      }
      await expect(
        references.getByRole("button", { name: "Show less" }),
      ).toHaveCount(9);
      serious.push(...(await scan()));

      expect(serious).toEqual([]);
    });
  });
}

// The landmarks a screen reader jumps between: one banner, one main and one
// contentinfo, each at the top level, and nothing a visitor reads outside
// them. axe rates these rules moderate, under the serious line the scans
// above hold, so they are asked for here by name and fail at any impact.
// axe counts any link to an #anchor on the page as a skip link and lets it
// stand outside, the wordmark (#top) too, so the outline snapshot below is
// what checks that the wordmark and the section links are in the banner.
test("puts every part of the page in a landmark", async ({
  page,
  homePage,
}) => {
  await homePage.goto();
  await expect(homePage.projects.cards).toBeVisible();

  const { violations } = await new AxeBuilder({ page })
    .withRules([
      "region",
      "landmark-one-main",
      "landmark-no-duplicate-banner",
      "landmark-no-duplicate-contentinfo",
      "landmark-banner-is-top-level",
      "landmark-main-is-top-level",
      "landmark-unique",
    ])
    .analyze();

  expect(
    violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target }) => target.join(" ")),
    })),
  ).toEqual([]);
});

// target="_blank" is silent, so a screen reader gives no warning that a link
// leaves the page for a new tab. Every external link has to say so itself,
// in its aria-label (src/common/newTab.ts). It also carries rel="noreferrer",
// as the convention asks and the site's case study claims, so the page it
// opens learns nothing of where the visitor came from.
test("every external link says that it opens a new tab, and sends no referrer", async ({
  page,
  homePage,
}) => {
  await homePage.goto();
  await expect(homePage.projects.cards).toBeVisible();

  // Every link that leaves the page, with the name a screen reader reads: the
  // label where there is one, else the link's own words, hidden ones included.
  const external = () =>
    page.getByRole("link").evaluateAll((links) =>
      links
        .filter((link) => link.getAttribute("target") === "_blank")
        .map((link) => ({
          href: link.getAttribute("href"),
          name: link.getAttribute("aria-label") ?? link.textContent ?? "",
          noReferrer: (link.getAttribute("rel") ?? "")
            .split(/\s+/)
            .includes("noreferrer"),
        })),
    );

  // The hrefs of the ones that don't say it, so a failure names them.
  const unannounced = async () => {
    const links = await external();
    expect(links.length).toBeGreaterThan(0);
    return links
      .filter(({ name }) => !name.includes("opens in a new tab"))
      .map(({ href }) => href);
  };

  // The hrefs of the ones that would send a referrer.
  const referring = async () =>
    (await external())
      .filter(({ noReferrer }) => !noReferrer)
      .map(({ href }) => href);

  // The cards and the footer first, then the links inside each case study:
  // only one is open at a time, so each is checked as it opens.
  expect(await unannounced()).toEqual([]);
  expect(await referring()).toEqual([]);

  const cards = homePage.projects.caseStudyButtons;

  for (let index = 0; index < (await cards.count()); index++) {
    await cards.nth(index).click();
    await page
      .locator("details")
      .evaluateAll((elements) =>
        elements.forEach((element) => element.setAttribute("open", "")),
      );
    expect(await unannounced()).toEqual([]);
    expect(await referring()).toEqual([]);
  }
});

// The page's outline as a screen reader moves through it: the landmarks, the
// sections as named regions, every heading at its level, and the controls
// with their names and states. Other specs check each part's own content;
// this one fails if a landmark, a region or a heading level goes missing, or
// a control loses its name or its state. The template matches in part: what
// it leaves out may change freely, what it names must stay, in this order.
// Desktop alone, since on a phone the section links are in the closed menu.
// A line whose name holds ": " is quoted whole, or YAML reads it as a key.
test("the page's outline holds its landmarks, regions and headings @desktop", async ({
  page,
  homePage,
}) => {
  await homePage.goto();

  await expect(page.locator("body")).toMatchAriaSnapshot(`
    - link "Skip to content"
    - banner:
      - link "Szymon Rojek"
      - navigation "Sections":
        - list:
          - listitem:
            - link "How I test"
          - listitem:
            - link "AI"
          - listitem:
            - link "This site"
          - listitem:
            - link "Experience"
          - listitem:
            - link "Skills"
          - listitem:
            - link "References"
        - link "Let’s talk"
    - main:
      - region /^Szymon Rojek, Test Engineer:/:
        - heading /^Szymon Rojek, Test Engineer:/ [level=1]
        - img "Szymon Rojek"
      - region "How I test":
        - heading "How I test" [level=2]
        - heading /Static SQL audit/ [level=3]:
          - button [expanded]
        - region "Static SQL audit"
        - heading /Rules & Gherkin/ [level=3]:
          - button [expanded=false]
        - heading /SQL reconciliation/ [level=3]:
          - button [expanded=false]
        - heading /Root-cause analysis/ [level=3]:
          - button [expanded=false]
      - region "How I use AI":
        - heading "How I use AI" [level=2]
        - heading [level=3]
        - heading [level=3]
        - heading [level=3]
        - heading [level=3]
      - region "This site":
        - heading "This site" [level=2]
        - list "Case studies":
          - listitem:
            - heading [level=3]
            - 'button "Case study: This website" [expanded=false]'
            - 'link "Code: This website (opens in a new tab)"'
      - region "Experience":
        - heading "Experience" [level=2]
        - article "Test Engineer, Equiniti":
          - heading "Test Engineer" [level=3]
      - region "Skills & learning":
        - heading "Skills & learning" [level=2]
        - heading "Testing" [level=3]
        - heading "Automation" [level=3]
        - heading "Programming" [level=3]
        - heading "Learning" [level=3]
      - region "References":
        - heading "References" [level=2]
        - list "Recommendations from colleagues"
        - button "Show all references" [expanded=false]
    - contentinfo:
      - region:
        - heading [level=2]
        - button /^Copy my email address, /
        - status
      - list:
        - listitem:
          - link "GitHub (opens in a new tab)"
        - listitem:
          - link "LinkedIn (opens in a new tab)"
      - button "Dark mode" [pressed=false]
  `);
});
