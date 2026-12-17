import AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import { test, expect, pageErrors, pauseClock } from "./fixtures";
import {
  FOOTER,
  NIGHT,
  ON_DARK_ROW,
  PAGE,
  QUIET_WHITE,
  TRANSPARENT,
  WASABI,
  WHITE,
} from "./data/colours";

// The test strategy's pages, each written into an HTML file of its own by
// the build (scripts/prerender.ts): the five, in order. The titles are test
// data, written out here, never read from the content file. A hub stood at
// /this-site/ from 2026-12-11 until 2026-12-13, when the user had the page
// removed: the top bar's "Test strategy" item opens these five instead, and
// the folder's address now holds a file that sends a visitor to the first
// page.
const strategy = "How this site is tested";
const pages = [
  { path: "/this-site/risks/", title: "Risk analysis", line: "01 / 05" },
  { path: "/this-site/levels/", title: "Test levels", line: "02 / 05" },
  {
    path: "/this-site/framework/",
    title: "Automation framework",
    line: "03 / 05",
  },
  { path: "/this-site/pipeline/", title: "Quality gates", line: "04 / 05" },
  { path: "/this-site/results/", title: "Test effectiveness", line: "05 / 05" },
];
const live = "https://szymonrojek.com";

// Everything the page throws or logs as an error, and every heading React
// takes out of the document as it loads: a page it had to redraw rather
// than take over.
const watchLoad = async (page: Page) => {
  const errors = pageErrors(page);
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(message.text());
    }
  });
  await page.addInitScript(() => {
    const removedHeadings: string[] = [];
    new MutationObserver((records) => {
      for (const { removedNodes } of records) {
        removedNodes.forEach((node) => {
          if (
            node instanceof Element &&
            (node.matches("h1") || node.querySelector("h1"))
          ) {
            removedHeadings.push(node.nodeName);
          }
        });
      }
    }).observe(document, { childList: true, subtree: true });
    Object.assign(window, { removedHeadings });
  });

  return {
    errors,
    removedHeadings: () =>
      page.evaluate(
        () =>
          (window as unknown as { removedHeadings: string[] }).removedHeadings,
      ),
  };
};

test.describe("the test strategy's pages @desktop", () => {
  test("each is served whole, with a head of its own @smoke", async ({
    request,
  }) => {
    for (const { path, title } of pages) {
      await test.step(path, async () => {
        const html = await (await request.get(path)).text();

        expect(html).toContain(`<h1 id="page-heading"`);
        expect(html).toContain(title);
        expect(html).toContain(`<title>${title}`);
        expect(html).toContain(`<link rel="canonical" href="${live}${path}"`);
        expect(html).toContain(`content="${live}${path}"`);
        // The page's own description, not the homepage's.
        expect(html).not.toContain("open to Data QA and Test Automation");
        expect(html).toContain('"@type":"BreadcrumbList"');
        expect(html).toContain('http-equiv="Content-Security-Policy"');
      });
    }
  });

  test("the list beside a page leads on through all five", async ({
    page,
    thisSitePage,
  }) => {
    // On the page, its own number marked in the list beside it, and no
    // other.
    const expectOn = async ({ path, title, line }: (typeof pages)[number]) => {
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(thisSitePage.heading).toHaveText(title);
      // The line over it carries the strategy's name and this page's own
      // number: the order the work happens in.
      await expect(thisSitePage.eyebrow).toHaveText(`Test strategy · ${line}`);
      await expect(thisSitePage.step(title)).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect
        .poll(() =>
          thisSitePage.steps.evaluateAll(
            (links) =>
              links.filter((link) => link.hasAttribute("aria-current")).length,
          ),
        )
        .toBe(1);
    };

    // The previous/next band left on 2026-12-13: the list beside the parts
    // is the way between the pages, and its title is plain text since the
    // hub it used to link to went the same day.
    await thisSitePage.goto(pages[0].path);
    await expectOn(pages[0]);
    await expect(thisSitePage.stepsTitle).toHaveText(strategy);
    await expect(thisSitePage.steps.filter({ hasText: strategy })).toHaveCount(
      0,
    );

    for (const next of pages.slice(1)) {
      await test.step(next.title, async () => {
        await thisSitePage.step(next.title).click();
        await expectOn(next);
      });
    }
  });

  // The hub page went on 2026-12-13, at the user's word. Its address holds
  // a file with nothing of its own that sends a visitor to the first page,
  // so no link to /this-site/ ends on GitHub Pages' 404, and search engines
  // are told to keep the five pages instead of it.
  test("the folder's own address sends a visitor to the first page", async ({
    page,
    request,
    thisSitePage,
  }) => {
    const html = await (await request.get("/this-site/")).text();

    expect(html).toContain('content="0; url=/this-site/risks/"');
    expect(html).toContain('content="noindex, follow"');
    expect(html).toContain(
      `<link rel="canonical" href="${live}/this-site/risks/"`,
    );
    // Nothing of the hub it replaced: no hero line, no opening paragraph,
    // no case study.
    expect(html).not.toContain("Built in my own time");
    expect(html).not.toContain("Nothing ships unless every gate passes");
    expect(html).not.toContain("case-study");

    await thisSitePage.goto("/this-site/");

    await expect(page).toHaveURL(new RegExp(`${pages[0].path}$`));
    await expect(thisSitePage.heading).toHaveText(pages[0].title);
  });

  test("the app takes the page over as it is, with no error", async ({
    page,
    thisSitePage,
  }) => {
    const load = await watchLoad(page);
    await thisSitePage.goto(pages[0].path);

    // The app's cleanup has run: it has the page.
    await expect(page.locator("body")).not.toHaveAttribute("data-prerendered");
    await expect(thisSitePage.head.prerenderedStyles).toHaveCount(0);
    await expect(thisSitePage.heading).toHaveText(pages[0].title);
    expect(await load.removedHeadings()).toEqual([]);
    expect(load.errors).toEqual([]);
  });

  test("a part's address lands on its heading", async ({ thisSitePage }) => {
    await thisSitePage.goto(`${pages[0].path}#traceability`);

    await expect(thisSitePage.part("Traceability")).toBeInViewport();
    await expect(thisSitePage.part("Product risks")).not.toBeInViewport();
  });

  test("ends on a wave from the page's own colour, in both themes", async ({
    thisSitePage,
  }) => {
    // These pages end on their parts, not on a band (the previous/next band
    // left on 2026-12-13), so the footer's wave rises from the page's own
    // colour, as it does on every page of the site since that day. A wave
    // that kept a band's colour would draw a stripe across the page.
    await thisSitePage.goto(pages[2].path);

    const wave = thisSitePage.wave("footer");
    await expect(wave).toHaveCSS("background-color", PAGE);
    await expect(wave).toHaveCSS("color", FOOTER);

    await thisSitePage.footer.themeSwitch.click();
    await expect(wave).toHaveCSS("background-color", NIGHT);
    // The footer is the same colour in both themes, a shade over the dark
    // page since 2026-12-13, so the swell shows there too.
    await expect(wave).toHaveCSS("color", FOOTER);
  });

  // The band's words are set in from the page's own column since
  // 2026-12-15, at the user's word: the strategy's pages open like the home
  // hero on larger screens, which took the same indent (heroIndent, one
  // value for the three bands) the day before. The baseline is the list
  // beside the parts, which stands on the column's own edge, so the measure
  // holds however the column is centred.
  test("sets the band's words in from the column, as the home hero's are", async ({
    thisSitePage,
  }) => {
    await thisSitePage.goto(pages[0].path);

    const column = (await thisSitePage.stepsTitle.boundingBox())!;
    // The desktop project is 1280px wide, where the indent is 5.5vw.
    for (const part of [
      thisSitePage.eyebrow,
      thisSitePage.heading,
      thisSitePage.lead,
    ]) {
      const words = (await part.boundingBox())!;
      expect(Math.round(words.x - column.x)).toBe(70);
    }
  });

  // The opening band wears the hero's faint table grid, laid from its
  // bottom edge, and the wave under it carries the same grid from its top,
  // so the lines run on to the wave's own edge (the user, 2026-12-02). The
  // homepage held this until 2026-12-15, when its band became a
  // photograph: these pages are where the grid lives now.
  test("lays the table grid through the band and on into its wave", async ({
    thisSitePage,
  }) => {
    await thisSitePage.goto(pages[0].path);

    // 4% since 2026-12-13: at the 7% it had, the accent line over the
    // heading read 4.34:1 where it crossed a line, under AA (grid.ts).
    // White since 2026-12-17, when the band became dark in both themes:
    // the heading ink it was drawn in has nothing to show against there.
    const grid =
      "linear-gradient(rgba(255, 255, 255, 0.04) 1px, rgba(0, 0, 0, 0) 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, rgba(0, 0, 0, 0) 1px)";
    // Two layers, the rows' lines and the columns', each laid the same way.
    // The page writes one position and one size, which CSS repeats for
    // every layer. Chromium reported the value once per layer until the
    // build that came with Playwright 1.65, and reports it as written
    // since, so each layer's own value is what is compared, however the
    // browser lists it.
    const gridOf = (element: Locator) =>
      element.evaluate((node) => {
        const style = getComputedStyle(node);
        const perLayer = (list: string) => {
          const values = list.split(/,\s*/);
          return [0, 1].map((layer) => values[layer % values.length]);
        };
        return {
          backgroundImage: style.backgroundImage,
          backgroundPosition: perLayer(style.backgroundPosition),
          backgroundSize: perLayer(style.backgroundSize),
        };
      });
    const cells = ["96px 32px", "96px 32px"];

    await expect
      .poll(() => gridOf(thisSitePage.band))
      .toEqual({
        backgroundImage: grid,
        backgroundPosition: ["0% 100%", "0% 100%"],
        backgroundSize: cells,
      });
    await expect
      .poll(() => gridOf(thisSitePage.wave("hero")))
      .toEqual({
        backgroundImage: grid,
        backgroundPosition: ["0% 0%", "0% 0%"],
        backgroundSize: cells,
      });
    // The footer's own carries none.
    await expect(thisSitePage.wave("footer")).toHaveCSS(
      "background-image",
      "none",
    );
  });

  test("breaks nothing in its own policy, in either theme", async ({
    page,
    thisSitePage,
  }) => {
    await page.addInitScript(() => {
      const refused: string[] = [];
      Object.assign(window, { refused });
      document.addEventListener("securitypolicyviolation", (event) => {
        refused.push(`${event.violatedDirective}: ${event.blockedURI}`);
      });
    });
    await thisSitePage.goto(pages[3].path);

    const policy = (await thisSitePage.head.policy()) ?? "";
    const hashes = policy.match(/'sha256-[A-Za-z0-9+/=]+'/g) ?? [];
    expect(hashes).toHaveLength(await thisSitePage.head.inlineScripts.count());

    await thisSitePage.footer.themeSwitch.click();
    await expect(thisSitePage.head.html).toHaveAttribute("data-theme", "dark");

    expect(
      await page.evaluate(
        () => (window as unknown as { refused: string[] }).refused,
      ),
    ).toEqual([]);
  });
});

test.describe("the header on a strategy page", () => {
  test("leads back to the homepage's sections", async ({
    page,
    homePage,
    thisSitePage,
  }) => {
    await thisSitePage.goto(pages[1].path);

    await (await thisSitePage.topBar.sectionLink("Experience")).click();

    await expect(page).toHaveURL(/\/#experience$/);
    // The jump to the section runs in an effect, so it waits for the app to
    // mount: 867ms on the live site, measured on this viewport, and longer on
    // a runner with every worker busy, where the 5s default left the section
    // at ratio 0 through all thirteen polls (2026-12-15). The page lands
    // right - what is above the section settles before the jump, not after -
    // so this wants patience, not a weaker assertion.
    await expect(homePage.experience.root).toBeInViewport({ timeout: 15_000 });
  });

  // The bar has carried no fill since 2026-12-16 and stands bare wherever
  // the page stands, so what is under it decides its words. **Since
  // 2026-12-17 that is a dark block on every page of the site**: the user
  // had these pages open dark whichever theme the visitor is in, as the
  // homepage's hero and the references page already did, both photographs
  // under a Plum Noir veil. So the words are white here too, under the
  // same mark those two carry, data-on-dark. They were the heading ink
  // while the band was the light plum.
  test("sets the header's words in white on the dark opening band @desktop", async ({
    thisSitePage,
  }) => {
    await thisSitePage.goto(pages[1].path);
    const skills = thisSitePage.topBar.link("Skills");

    await expect(thisSitePage.topBar.strip).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
    await expect(thisSitePage.topBar.strip).toHaveAttribute("data-on-dark", "");
    await expect(skills).toHaveCSS("color", WHITE);

    // The hairline along its foot (2026-12-16) is a see-through white on a
    // dark block, as it is on the two photographs; it was the light bar's
    // own quiet rule, #DDD3D9, while this band was light.
    await expect(thisSitePage.topBar.strip).toHaveCSS(
      "border-bottom-width",
      "1px",
    );
    await expect(thisSitePage.topBar.strip).toHaveCSS(
      "border-bottom-color",
      QUIET_WHITE,
    );

    await skills.hover();

    // Wasabi under the pointer, once the fade ends: the accent a dark
    // block takes in both themes, the light theme's olive being 2.97:1 on
    // it.
    await expect(skills).toHaveCSS("color", WASABI);
  });

  // The panel under "Test strategy" marks the page being read since
  // 2026-12-17, as the list beside the parts does: it opens with one row
  // already filled, which is where the eye lands first.
  test("marks the page being read in the Test strategy panel @desktop", async ({
    thisSitePage,
  }) => {
    await thisSitePage.goto(pages[2].path);
    const panel = thisSitePage.topBar.sitePages;

    await thisSitePage.topBar.siteToggle.hover();

    const marked = panel.getByRole("link", { name: /^Automation framework/ });
    await expect(marked).toHaveAttribute("aria-current", "page");
    // A white at 22% on the dark panel (1.36:1), with Wasabi on it; the
    // four rows beside it carry neither. The fill is the panel's own, not
    // one of the page's: the navigation keeps one set of colours whatever
    // the theme (2026-12-17).
    await expect(marked).toHaveCSS("background-color", ON_DARK_ROW);
    await expect(marked).toHaveCSS("color", WASABI);
    await expect(panel.getByRole("link", { name: /^Risk analysis/ })).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
    await expect(
      panel.getByRole("link", { name: /^Risk analysis/ }),
    ).not.toHaveAttribute("aria-current");
  });

  test("keeps “Let’s talk” on the page, at its footer", async ({
    page,
    thisSitePage,
  }) => {
    await thisSitePage.goto(pages[1].path);

    await (await thisSitePage.topBar.sectionLink("Let’s talk")).click();

    await expect(page).toHaveURL(new RegExp(`${pages[1].path}#contact$`));
    await expect(thisSitePage.footer.heading).toBeInViewport();
  });
});

// The small line over the heading decodes into place as the page opens, as
// the hero's does (the user, 2026-12-15): for 1.2 s its letters are random
// glyphs drawn over the words (data-shown), while the words themselves stay
// in the page for screen readers and search engines. Every page of the
// strategy wears the same shell, so the line is the shell's own
// (features/Page). The page's clock is run by hand, so the moment can be
// caught.
test.describe("the line over a strategy page's heading @desktop", () => {
  const words = "Test strategy · 02 / 05";

  test("decodes into its words as the page opens", async ({
    page,
    thisSitePage,
  }) => {
    const line = thisSitePage.eyebrow;
    await page.clock.install();
    await thisSitePage.goto(pages[1].path);

    await expect(async () => {
      await page.clock.runFor(50);
      await expect(line).toHaveAttribute("data-shown", /^.{23}$/, {
        timeout: 100,
      });
    }).toPass();
    await expect(line).not.toHaveAttribute("data-shown", words);
    await expect(line).toHaveText(words);
    // Then the words alone, for good, in the accent the band takes:
    // Wasabi in both themes since 2026-12-17, the band being a dark block
    // whichever theme the page is in (the olive until then).
    await page.clock.runFor(1500);
    await expect(line).not.toHaveAttribute("data-shown");
    await expect(line).toHaveCSS("color", WASABI);
  });

  test("shows its words at once with reduced motion", async ({
    page,
    thisSitePage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // The clock stopped before the page opens, as the line would decode as
    // soon as it is drawn: a decoding that ran against the setting could
    // not end while the check below waits.
    await page.clock.install();
    await pauseClock(page);
    await thisSitePage.goto(pages[1].path);
    const line = thisSitePage.eyebrow;

    await page.clock.runFor(300);
    await expect(line).not.toHaveAttribute("data-shown");
    await expect(line).toHaveText(words);
  });
});

// The list beside the parts is for desktops alone since 2026-12-13, at the
// user's word. Up to 991px it stood over the page's own text, a second copy
// of the five links the menu already holds open there, so a reader met them
// twice before the first word of the page.
test("the list beside the parts is gone on a phone, the menu holding the pages @mobile", async ({
  request,
  thisSitePage,
}) => {
  await thisSitePage.goto(pages[0].path);

  // Nothing of it on screen or in the accessibility tree, and the page's
  // own parts in its place.
  await expect(thisSitePage.stepNav).toBeHidden();
  await expect(thisSitePage.steps).toHaveCount(0);
  await expect(thisSitePage.part("Traceability")).toBeVisible();

  // The way between the pages on a phone: the menu, where the five stand
  // open under the label.
  await thisSitePage.topBar.menuButton.click();
  for (const { title } of pages) {
    await expect(thisSitePage.topBar.link(title)).toBeVisible();
  }

  // Hidden with CSS, never left out, so the links are still in the HTML a
  // search engine reads.
  const html = await (await request.get(pages[0].path)).text();
  for (const { path } of pages) {
    expect(html).toContain(`href="${path}"`);
  }
});

// Below 992px there is no indent, on these pages as on the two
// photographic bands: the band is narrow there and the words already reach
// across it, so they keep the column's own edge.
test("keeps the band's words on the column's edge on a phone @mobile", async ({
  thisSitePage,
}) => {
  await thisSitePage.goto(pages[0].path);

  // The parts stand on the column's edge, the list beside them being hidden
  // at this width.
  const column = (await thisSitePage.part("Approach").boundingBox())!;
  for (const part of [
    thisSitePage.eyebrow,
    thisSitePage.heading,
    thisSitePage.lead,
  ]) {
    const words = (await part.boundingBox())!;
    expect(Math.round(words.x - column.x)).toBe(0);
  }
});

test("a table's rows stack into cards on a phone @mobile", async ({
  page,
  thisSitePage,
}) => {
  await thisSitePage.goto(pages[0].path);

  const risks = thisSitePage.table("Product risks");
  // The IDs are bare numbers since 2026-12-13, at the user's word.
  const name = risks.getByRole("rowheader", { name: "1", exact: true });
  const cell = risks.getByRole("cell", {
    name: /The first screen loads wrong/,
  });
  await expect(cell).toBeVisible();
  // One under the other, each on the table's left edge, rather than side by
  // side in a row too wide for the screen.
  const nameBox = (await name.boundingBox())!;
  const cellBox = (await cell.boundingBox())!;
  expect(cellBox.y).toBeGreaterThanOrEqual(nameBox.y + nameBox.height);
  expect(cellBox.x).toBe(nameBox.x);
  // Nothing on the page is wider than the window.
  await expect
    .poll(() =>
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    )
    .toBeLessThanOrEqual(0);
});

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("has no serious accessibility violations", async ({
      page,
      thisSitePage,
    }) => {
      for (const path of [pages[0].path, pages[2].path, pages[4].path]) {
        await test.step(path, async () => {
          await thisSitePage.goto(path);
          await expect(thisSitePage.heading).toBeVisible();

          const { violations } = await new AxeBuilder({ page })
            .options({
              rules: { "label-content-name-mismatch": { enabled: true } },
            })
            .analyze();
          const serious = violations
            .filter(
              ({ impact }) => impact === "serious" || impact === "critical",
            )
            .map(({ id, nodes }) => `${id}: ${nodes.length}`);

          expect(serious).toEqual([]);
        });
      }
    });
  });
}
