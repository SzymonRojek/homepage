import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("has no serious accessibility violations", async ({
      page,
      homePage,
      referencesPage,
      thisSitePage,
    }) => {
      // Four full axe scans (the homepage, the references closed and then
      // with every card open, and a strategy page): about 20 s alone, past
      // the 30 s limit on a busy machine.
      test.slow();
      await homePage.goto();
      await expect(homePage.hero.heading).toBeVisible();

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

      // The homepage as it opens.
      const serious = await scan();

      // Then the references, a page of their own since 2026-12-13: all nine
      // closed as the page opens, which the same scan reads first, and then
      // one open, with its full text, its marked words and its "Show less".
      // **One is as many as there can be since 2026-12-16**: a press on
      // another card folds the first back, since the open card takes its
      // whole row and two open rows would leave the grid part empty. The
      // nine were opened one after another here until then.
      await referencesPage.goto();
      serious.push(...(await scan()));
      const readMore = referencesPage.references.root.getByRole("button", {
        name: "Read more",
      });
      await expect(readMore).toHaveCount(9);

      await readMore.first().click();

      await expect(
        referencesPage.references.root.getByRole("button", {
          name: "Show less",
        }),
      ).toHaveCount(1);
      await expect(readMore).toHaveCount(8);
      serious.push(...(await scan()));

      // Then a strategy page with its tables, where the hub and its case
      // study stood until 2026-12-13: this-site.spec.ts scans three of the
      // five in both themes, and this one keeps the whole set in one place.
      await thisSitePage.goto("/this-site/framework/");
      await expect(thisSitePage.heading).toBeVisible();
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
  referencesPage,
  thisSitePage,
}) => {
  const landmarks = async () => {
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

    return violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target }) => target.join(" ")),
    }));
  };

  await homePage.goto();
  await expect(homePage.hero.heading).toBeVisible();
  expect(await landmarks()).toEqual([]);

  // The references and the strategy's pages carry the same header and
  // footer round a page of their own.
  await referencesPage.goto();
  await expect(referencesPage.heading).toBeVisible();
  expect(await landmarks()).toEqual([]);

  await thisSitePage.goto("/this-site/risks/");
  await expect(thisSitePage.heading).toBeVisible();
  expect(await landmarks()).toEqual([]);
});

// target="_blank" is silent, so a screen reader gives no warning that a link
// leaves the page for a new tab. Every external link has to say so itself,
// in its aria-label (src/common/newTab.ts). It also carries rel="noreferrer",
// as the convention asks and the site's case study claims, so the page it
// opens learns nothing of where the visitor came from.
test("every external link says that it opens a new tab, and sends no referrer", async ({
  page,
  homePage,
  thisSitePage,
}) => {
  await homePage.goto();
  await expect(homePage.hero.heading).toBeVisible();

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

  // The homepage and its footer first, then a strategy page, which carries
  // the same footer and links of its own. The case study's links left the
  // site with the hub on 2026-12-13.
  expect(await unannounced()).toEqual([]);
  expect(await referring()).toEqual([]);

  await thisSitePage.goto("/this-site/framework/");
  await expect(thisSitePage.heading).toBeVisible();
  expect(await unannounced()).toEqual([]);
  expect(await referring()).toEqual([]);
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
            - link "Experience"
          - listitem:
            - link "Skills"
          - listitem:
            - link "References"
          - listitem:
            - 'button "Test strategy" [expanded=false]'
        - link "Let’s talk"
    - main:
      - region /^Szymon Rojek, Test Engineer:/:
        - img /at his desk/
        - heading /^Szymon Rojek, Test Engineer:/ [level=1]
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
        - img /two screens/
        - heading [level=3]
        - heading [level=3]
        - heading [level=3]
        - heading [level=3]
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
      - link "Back to top"
  `);
});

// The references' own page, in the same shell: the heading, the section's
// off-screen name and all nine cards, each with its own button. The top
// bar's links lead back to the homepage's sections from here.
test("the references page's outline holds its heading and all nine cards @desktop", async ({
  page,
  referencesPage,
}) => {
  await referencesPage.goto();

  await expect(page.locator("body")).toMatchAriaSnapshot(`
    - link "Skip to content"
    - banner:
      - link "Szymon Rojek"
      - navigation "Sections"
    - main:
      - region /colleagues/:
        - img /letter of recommendation/
        - heading /colleagues/ [level=1]
        - paragraph
      - region "References":
        - heading "References" [level=2]
        - list "Recommendations from colleagues":
          - listitem:
            - figure
            - 'button "Read more" [expanded=false]'
    - contentinfo:
      - button "Dark mode" [pressed=false]
  `);
  await expect(referencesPage.references.quotes).toHaveCount(9);
});
