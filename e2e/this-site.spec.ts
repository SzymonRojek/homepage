import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect, pageErrors } from "./fixtures";
import { FOOTER, NIGHT, PAGE } from "./data/colours";

// The test strategy's pages, each written into an HTML file of its own by
// the build (scripts/prerender.ts): the five, in order. The titles are test
// data, written out here, never read from the content file. A hub stood at
// /this-site/ from 2026-12-11 until 2026-12-13, when the user had the page
// removed: the top bar's "Test strategy" item opens these five instead, and
// the folder's address now holds a file that sends a visitor to the first
// page.
const strategy = "How this site is tested";
const pages = [
  { path: "/this-site/risks/", title: "Risk analysis" },
  { path: "/this-site/levels/", title: "Test levels" },
  { path: "/this-site/framework/", title: "Automation framework" },
  { path: "/this-site/pipeline/", title: "Quality gates" },
  { path: "/this-site/results/", title: "Test effectiveness" },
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
    const expectOn = async ({ path, title }: (typeof pages)[number]) => {
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(thisSitePage.heading).toHaveText(title);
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
    await expect(homePage.experience.root).toBeInViewport();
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
