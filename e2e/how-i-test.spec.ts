import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { test, expect, themeSwitch } from "./fixtures";

const section = (page: Page) =>
  page.getByRole("region", { name: "How I test" });
// A stage's button is named by its phase, title and motto; found by its
// title.
const stage = (page: Page, title: string) =>
  section(page).getByRole("button", { name: title });
// A stage's details, named by its title.
const details = (page: Page, title: string) =>
  section(page).getByRole("region", { name: title, exact: true });

// The stages in the order the tests open them: from 01 round to 00, since
// 00 is open on load in a row, where the open stage is aria-disabled and
// can't be clicked.
const inTurn = (list: typeof stages) => [...list.slice(1), list[0]];

const stages = [
  {
    title: "Static SQL audit",
    check: "Stored procedures reviewed directly against mapping specs",
  },
  {
    title: "Rules & Gherkin",
    check: "Positive, negative & boundary cases derived from mapping rules",
  },
  {
    title: "SQL reconciliation",
    check: "Source-to-target completeness: counts, totals & field values",
  },
  {
    title: "Root-cause analysis",
    check: "Anomalies chased with exploratory SQL, beyond scripted tests",
  },
];

test.describe("How I test", () => {
  test("opens with my story, then the pipeline, as the first section", async ({
    page,
  }) => {
    await page.goto("./");

    const story = section(page).getByRole("article", {
      name: "Beyond the obvious bugs",
    });
    await expect(story).toContainText(
      "starting before the first row is loaded",
    );
    expect((await story.boundingBox())!.y).toBeLessThan(
      (await stage(page, stages[0].title).boundingBox())!.y,
    );
    await expect(section(page).getByRole("button")).toHaveText([
      /^00/,
      /^01/,
      /^02/,
      /^03/,
    ]);
    // "obvious" is marked by its colour alone, the olive accent.
    const marked = story.getByText("obvious", { exact: true });
    await expect(marked).toHaveCSS("color", "rgb(77, 107, 20)");
    await expect(marked).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

    // The first section, right under the hero, since 2026-11-27.
    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }).first(),
    ).toHaveText("How I test");
  });

  test("opens a stage from the keyboard", async ({ page }) => {
    await page.goto("./");

    const rules = stage(page, "Rules & Gherkin");
    await rules.focus();
    await page.keyboard.press("Enter");
    await expect(rules).toHaveAttribute("aria-expanded", "true");
    await expect(details(page, "Rules & Gherkin")).toBeVisible();
    await expect(details(page, "Rules & Gherkin")).toContainText(
      stages[1].check,
    );
  });

  test("keeps all four stages' details in the HTML from the server", async ({
    request,
  }) => {
    const html = await (await request.get("/")).text();

    // The closed stages are hidden by CSS, never left out, so search
    // engines and AI tools read all four.
    for (const { check } of stages) {
      expect(html).toContain(check.replaceAll("&", "&amp;"));
    }
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no serious accessibility violations with each stage open, ${colorScheme}`, async ({
      page,
    }) => {
      test.slow();
      await page.emulateMedia({ colorScheme });
      await page.goto("./");

      const scan = async (state: string) => {
        const { violations } = await new AxeBuilder({ page })
          .include('[aria-labelledby="how-i-test"]')
          // Label in Name, as the page-wide scan asks for it.
          .options({
            rules: { "label-content-name-mismatch": { enabled: true } },
          })
          .analyze();
        expect(
          violations
            .filter(
              ({ impact }) => impact === "serious" || impact === "critical",
            )
            .map(({ id, nodes }) => `${id}: ${nodes.length}`),
          state,
        ).toEqual([]);
      };

      // As it loads (00 open in a row, none in a column), then each stage.
      await scan("as it loads");
      for (const { title } of inTurn(stages)) {
        await stage(page, title).click();
        await expect(stage(page, title)).toHaveAttribute(
          "aria-expanded",
          "true",
        );
        await scan(`with ${title} open`);
      }
    });
  }
});

test.describe("How I test in a row", () => {
  test("opens the first stage, and another on a click, in both themes @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    const audit = stage(page, "Static SQL audit");
    await expect(audit).toHaveAttribute("aria-expanded", "true");
    // Both words are in the page; only the open stage's shows.
    await expect(audit.getByText("Viewing details")).toBeVisible();
    await expect(audit.getByText("See details")).toBeHidden();
    // It stays open in a row, so it has no chevron to close it.
    await expect(audit.getByTestId("stage-chevron")).toBeHidden();
    // The open stage: a card with the accent's 2px edge.
    await expect(audit).toHaveCSS("border-top-color", "rgb(77, 107, 20)");
    await expect(audit).toHaveCSS("border-top-width", "2px");
    // A slab: its face shades from white at the top to a step darker.
    await expect(audit).toHaveCSS(
      "background-image",
      "linear-gradient(rgb(255, 255, 255), rgb(243, 238, 241))",
    );
    // Across the whole card, its clear 2px edge too: from the padding box
    // the gradient repeated into the edge and showed its white top again as
    // a bright line along the card's foot (2026-12-01).
    await expect(audit).toHaveCSS("background-origin", "border-box");
    await expect(details(page, "Static SQL audit")).toContainText(
      stages[0].check,
    );
    await expect(
      details(page, "Static SQL audit")
        .getByRole("list", { name: "Tools and artefacts" })
        .getByRole("listitem")
        .first(),
    ).toHaveCSS("font-family", /monospace/);

    const reconciliation = stage(page, "SQL reconciliation");
    // Every stage stands a little off the page; the open one higher. By
    // its shadow alone: no faint 1px ring round it, which read as a border
    // (removed 2026-12-01).
    await expect(reconciliation).not.toHaveCSS("box-shadow", "none");
    await expect(audit).not.toHaveCSS("box-shadow", "none");
    await expect(reconciliation).not.toHaveCSS("box-shadow", /0px 0px 0px 1px/);
    await expect(reconciliation.getByText("See details")).toBeVisible();
    await expect(reconciliation.getByText("Viewing details")).toBeHidden();
    // The chevron points down: the details open below.
    await expect(reconciliation.getByTestId("stage-chevron")).toBeVisible();
    await expect(reconciliation.getByTestId("stage-chevron")).toHaveCSS(
      "transform",
      "none",
    );
    // No outline on a closed stage: its shadow alone lifts it.
    await expect(reconciliation).toHaveCSS(
      "border-top-color",
      "rgba(0, 0, 0, 0)",
    );
    await reconciliation.click();
    await expect(reconciliation).toHaveAttribute("aria-expanded", "true");
    await expect(audit).toHaveAttribute("aria-expanded", "false");
    await expect(details(page, "SQL reconciliation")).toBeVisible();
    await expect(details(page, "Static SQL audit")).toBeHidden();

    await themeSwitch(page).click();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(34, 22, 29)",
    );
    await expect(reconciliation).toHaveCSS(
      "border-top-color",
      "rgb(217, 228, 54)",
    );
    await expect(reconciliation).toHaveCSS(
      "background-image",
      "linear-gradient(rgb(63, 47, 57), rgb(57, 42, 51))",
    );
  });

  test("stands the four stages in one row and moves nothing below when another opens @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    // Measured at the stages' headings: the open stage's button is lifted
    // 2px on purpose, which is paint, not layout.
    await expect
      .poll(() =>
        section(page)
          .getByRole("button")
          .evaluateAll(
            (buttons) =>
              new Set(
                buttons.map((button) =>
                  Math.round(button.parentElement!.getBoundingClientRect().top),
                ),
              ).size,
          ),
      )
      .toBe(1);

    // The details share one cell, as tall as the longest, so the section
    // after it stays where it is whichever stage is open.
    const next = page.getByRole("region", { name: "How I use AI" });
    const top = () =>
      next.evaluate((element) =>
        Math.round(element.getBoundingClientRect().top + window.scrollY),
      );
    const start = await top();
    for (const { title } of inTurn(stages)) {
      await stage(page, title).click();
      await expect(stage(page, title)).toHaveAttribute("aria-expanded", "true");
      await expect.poll(top, `with ${title} open`).toBe(start);
    }
  });
});

test.describe("How I test in a column", () => {
  test("starts with every stage closed and opens one right under it @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    for (const { title } of stages) {
      await expect(stage(page, title)).toHaveAttribute(
        "aria-expanded",
        "false",
      );
      await expect(details(page, title)).toBeHidden();
    }

    const rules = stage(page, "Rules & Gherkin");
    await expect(rules.getByText("See details")).toBeVisible();
    await rules.click();
    await expect(rules).toHaveAttribute("aria-expanded", "true");
    await expect(rules.getByText("Viewing details")).toBeVisible();
    // The card round it, the stage itself, takes the accent's 2px edge,
    // drawn as a ring, and its details open inside it.
    const card = rules.locator("../..");
    await expect(card).toHaveCSS(
      "box-shadow",
      /^rgb\(77, 107, 20\) 0px 0px 0px 2px/,
    );
    await expect(
      card.getByRole("region", { name: "Rules & Gherkin" }),
    ).toBeVisible();
    // The chevron turns up: a second tap closes it.
    // (A half turn, as Chrome writes it, with rounding in the middle.)
    await expect(rules.getByTestId("stage-chevron")).toHaveCSS(
      "transform",
      /^matrix\(-1, [^,]+, [^,]+, -1, 0, 0\)$/,
    );
    await expect(details(page, "Rules & Gherkin")).toContainText(
      stages[1].check,
    );
    // Its details sit between it and the next stage: the room above them
    // (under the tile) and below them (over the next stage), the smaller of
    // the two, is never negative.
    const room = async () => {
      const tile = (await rules.boundingBox())!;
      const panel = (await details(page, "Rules & Gherkin").boundingBox())!;
      const next = (await stage(page, "SQL reconciliation").boundingBox())!;
      return Math.min(
        panel.y - (tile.y + tile.height),
        next.y - (panel.y + panel.height),
      );
    };
    await expect.poll(room).toBeGreaterThanOrEqual(0);

    // A second tap closes it again.
    await rules.click();
    await expect(rules).toHaveAttribute("aria-expanded", "false");
    await expect(details(page, "Rules & Gherkin")).toBeHidden();
  });
});

test.describe("How I test before the script runs", () => {
  test.use({ javaScriptEnabled: false });

  // The build cannot know the width, so CSS alone opens the first stage in
  // a row and none in a column, and the script then agrees with it.
  test("shows the first stage's details in a row @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(details(page, "Static SQL audit")).toBeVisible();
    await expect(stage(page, "Static SQL audit")).toHaveCSS(
      "border-top-color",
      "rgb(77, 107, 20)",
    );
    await expect(
      stage(page, "Static SQL audit").getByText("Viewing details"),
    ).toBeVisible();
  });

  test("shows no stage's details in a column @mobile", async ({ page }) => {
    await page.goto("./");

    for (const { title } of stages) {
      await expect(details(page, title)).toBeHidden();
    }
  });
});

// On phones the title is one line with room to spare at every width. A fixed
// 32px fitted at 412px by 1px, so a system that sets text a little wider
// (Linux, as in PageSpeed) broke it onto two lines once the real font
// arrived, and the page moved.
for (const width of [360, 375, 390, 412, 430, 600, 767]) {
  test.describe(`the How I test title at ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("is one line with room to spare", async ({ page }) => {
      await page.goto("./");
      await page.evaluate(() => document.fonts.ready);
      const title = page.getByRole("heading", {
        name: "Beyond the obvious bugs",
      });

      const { size, lines, spare } = await title.evaluate((heading) => {
        const style = getComputedStyle(heading);
        const oneLine = heading.cloneNode(true) as HTMLElement;
        oneLine.removeAttribute("id");
        oneLine.style.cssText =
          "position: absolute; visibility: hidden; white-space: nowrap";
        heading.after(oneLine);
        const needs = oneLine.getBoundingClientRect().width;
        oneLine.remove();
        return {
          size: parseFloat(style.fontSize),
          lines: Math.round(
            heading.getBoundingClientRect().height /
              parseFloat(style.lineHeight),
          ),
          spare: 1 - needs / heading.clientWidth,
        };
      });

      expect(size).toBeLessThanOrEqual(32);
      expect(lines).toBe(1);
      expect(spare).toBeGreaterThan(0.02);
    });
  });
}

// The track beside the stages (since 2026-12-02): a point per stage on a
// line down the left margin, lit as a dot that follows the scroll reaches
// it. Beside the column alone since 2026-12-07 (the user): the line over
// the row of four went, so only the visible points count.
const points = (page: Page) =>
  section(page).getByTestId("stage-point").filter({ visible: true });
const lit = (page: Page) => () =>
  points(page).evaluateAll((found) =>
    found.map((point) => point.getAttribute("data-lit")),
  );
// Scrolls so the first stage's top stands this far down the window.
const firstStageAt = async (page: Page, fromTop: number) => {
  await stage(page, "Static SQL audit").evaluate((button, offset) => {
    window.scrollTo({
      top: button.getBoundingClientRect().top + window.scrollY - offset,
      behavior: "instant",
    });
  }, fromTop);
};

test.describe("The track beside the stages", () => {
  test("draws no track over the row of four, and one beside a tablet's column @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    await firstStageAt(page, 400);
    await expect(stage(page, "Static SQL audit")).toBeInViewport();
    await expect(points(page)).toHaveCount(0);
    // A tablet's column, the widest one: the cards stack, and the line
    // comes back, in the 32px margin.
    await page.setViewportSize({ width: 991, height: 900 });
    await firstStageAt(page, 400);
    await expect(points(page)).toHaveCount(4);
    const card = await stage(page, "Static SQL audit").boundingBox();
    const point = await points(page).first().boundingBox();
    expect(point!.x + point!.width).toBeLessThanOrEqual(card!.x);
    expect(point!.x).toBeGreaterThanOrEqual(0);
  });

  test("runs down the margin beside the cards, following the reading line @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    await firstStageAt(page, 700);
    await expect(points(page)).toHaveCount(4);
    await expect.poll(lit(page)).toEqual(["true", "false", "false", "false"]);
    // Each point beside its card, in the 16px margin on its left.
    const card = await stage(page, "Static SQL audit").boundingBox();
    const point = await points(page).first().boundingBox();
    expect(point!.x + point!.width).toBeLessThanOrEqual(card!.x);
    expect(point!.x).toBeGreaterThanOrEqual(0);
    // The last card's middle above the reading line: all four reached.
    await stage(page, "Root-cause analysis").evaluate((button) => {
      const { top, height } = button.getBoundingClientRect();
      window.scrollTo({
        top: window.scrollY + top + height / 2 - window.innerHeight * 0.4,
        behavior: "instant",
      });
    });
    await expect.poll(lit(page)).toEqual(["true", "true", "true", "true"]);
  });

  test("stands full, every point lit, with reduced motion @mobile", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");

    await firstStageAt(page, 880);
    await expect(points(page)).toHaveCount(4);
    // Nothing marks a point unreached, so all show lit: the accent.
    await expect.poll(lit(page)).toEqual([null, null, null, null]);
    await expect(points(page).first()).toHaveCSS(
      "background-color",
      "rgb(77, 107, 20)",
    );
  });
});
