import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "./fixtures";
import { TRANSPARENT, OLIVE, WASABI, NIGHT } from "./data/colours";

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
    homePage,
  }) => {
    await homePage.goto();

    const story = homePage.howITest.story;
    await expect(story).toContainText(
      "starting before the first row is loaded",
    );
    expect((await story.boundingBox())!.y).toBeLessThan(
      (await homePage.howITest.stage(stages[0].title).boundingBox())!.y,
    );
    await expect(homePage.howITest.stages).toHaveText([
      /^00/,
      /^01/,
      /^02/,
      /^03/,
    ]);
    // "obvious" is marked by its colour alone, the olive accent.
    const marked = story.getByText("obvious", { exact: true });
    await expect(marked).toHaveCSS("color", OLIVE);
    await expect(marked).toHaveCSS("background-color", TRANSPARENT);

    // The first section, right under the hero, since 2026-11-27.
    await expect(
      homePage.main.getByRole("heading", { level: 2 }).first(),
    ).toHaveText("How I test");
  });

  test("opens a stage from the keyboard", async ({ page, homePage }) => {
    await homePage.goto();

    const rules = homePage.howITest.stage("Rules & Gherkin");
    await rules.focus();
    await page.keyboard.press("Enter");
    await expect(rules).toHaveAttribute("aria-expanded", "true");
    await expect(homePage.howITest.details("Rules & Gherkin")).toBeVisible();
    await expect(homePage.howITest.details("Rules & Gherkin")).toContainText(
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
      homePage,
    }) => {
      test.slow();
      await page.emulateMedia({ colorScheme });
      await homePage.goto();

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
        await homePage.howITest.stage(title).click();
        await expect(homePage.howITest.stage(title)).toHaveAttribute(
          "aria-expanded",
          "true",
        );
        await scan(`with ${title} open`);
      }
    });
  }
});

// Two by two from 768px, with the details of all four in one cell under
// both rows: one stage is always open, the first on load.
test.describe("How I test two by two", () => {
  test("opens the first stage, and another on a click, in both themes @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();

    const audit = homePage.howITest.stage("Static SQL audit");
    await expect(audit).toHaveAttribute("aria-expanded", "true");
    // Both words are in the page; only the open stage's shows.
    await expect(audit.getByText("Viewing details")).toBeVisible();
    await expect(audit.getByText("See details")).toBeHidden();
    // It stays open in a row, so it has no chevron to close it.
    await expect(audit.getByTestId("stage-chevron")).toBeHidden();
    // The open stage: a card with the accent's 2px edge.
    await expect(audit).toHaveCSS("border-top-color", OLIVE);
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
    await expect(homePage.howITest.details("Static SQL audit")).toContainText(
      stages[0].check,
    );
    await expect(
      homePage.howITest
        .details("Static SQL audit")
        .getByRole("list", { name: "Tools and artefacts" })
        .getByRole("listitem")
        .first(),
    ).toHaveCSS("font-family", /monospace/);

    const reconciliation = homePage.howITest.stage("SQL reconciliation");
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
    await expect(reconciliation).toHaveCSS("border-top-color", TRANSPARENT);
    await reconciliation.click();
    await expect(reconciliation).toHaveAttribute("aria-expanded", "true");
    await expect(audit).toHaveAttribute("aria-expanded", "false");
    await expect(homePage.howITest.details("SQL reconciliation")).toBeVisible();
    await expect(homePage.howITest.details("Static SQL audit")).toBeHidden();

    await homePage.footer.themeSwitch.click();
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    await expect(reconciliation).toHaveCSS("border-top-color", WASABI);
    await expect(reconciliation).toHaveCSS(
      "background-image",
      "linear-gradient(rgb(63, 47, 57), rgb(57, 42, 51))",
    );
  });

  // Two to a row, in two rows, since 2026-12-16 (the user: two cards side
  // by side above a phone, two by two on larger screens as well); it was
  // one row of four from 992px until then.
  test("stands the four stages two by two and moves nothing below when another opens @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();

    // Measured at the stages' headings: the open stage's button is lifted
    // 2px on purpose, which is paint, not layout.
    await expect
      .poll(() =>
        homePage.howITest.stages.evaluateAll((buttons) => {
          const tops = buttons.map((button) =>
            Math.round(button.parentElement!.getBoundingClientRect().top),
          );
          const rows = [...new Set(tops)];
          return {
            rows: rows.length,
            perRow: rows.map((top) => tops.filter((at) => at === top).length),
            // 00 and 01 on the first row, 02 and 03 under them.
            inPageOrder: tops[0] === tops[1] && tops[2] === tops[3],
            secondRowLower: rows[1] > rows[0],
          };
        }),
      )
      .toEqual({
        rows: 2,
        perRow: [2, 2],
        inPageOrder: true,
        secondRowLower: true,
      });

    // The details share one cell, as tall as the longest, so the section
    // after it stays where it is whichever stage is open.
    const next = homePage.howIUseAI.root;
    const top = () =>
      next.evaluate((element) =>
        Math.round(element.getBoundingClientRect().top + window.scrollY),
      );
    const start = await top();
    for (const { title } of inTurn(stages)) {
      await homePage.howITest.stage(title).click();
      await expect(homePage.howITest.stage(title)).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      await expect.poll(top, `with ${title} open`).toBe(start);
    }
  });
});

test.describe("How I test in a column", () => {
  test("starts with every stage closed and opens one right under it @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    for (const { title } of stages) {
      await expect(homePage.howITest.stage(title)).toHaveAttribute(
        "aria-expanded",
        "false",
      );
      await expect(homePage.howITest.details(title)).toBeHidden();
    }

    const rules = homePage.howITest.stage("Rules & Gherkin");
    await expect(rules.getByText("See details")).toBeVisible();
    await rules.click();
    await expect(rules).toHaveAttribute("aria-expanded", "true");
    await expect(rules.getByText("Viewing details")).toBeVisible();
    // The card round it, the stage itself, takes the accent's 2px edge,
    // drawn as a ring, and its details open inside it.
    const card = homePage.howITest.stageCard("Rules & Gherkin");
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
    await expect(homePage.howITest.details("Rules & Gherkin")).toContainText(
      stages[1].check,
    );
    // Its details sit between it and the next stage: the room above them
    // (under the tile) and below them (over the next stage), the smaller of
    // the two, is never negative.
    const room = async () => {
      const tile = (await rules.boundingBox())!;
      const panel = (await homePage.howITest
        .details("Rules & Gherkin")
        .boundingBox())!;
      const next = (await homePage.howITest
        .stage("SQL reconciliation")
        .boundingBox())!;
      return Math.min(
        panel.y - (tile.y + tile.height),
        next.y - (panel.y + panel.height),
      );
    };
    await expect.poll(room).toBeGreaterThanOrEqual(0);

    // A second tap closes it again.
    await rules.click();
    await expect(rules).toHaveAttribute("aria-expanded", "false");
    await expect(homePage.howITest.details("Rules & Gherkin")).toBeHidden();
  });
});

test.describe("How I test before the script runs", () => {
  test.use({ javaScriptEnabled: false });

  // The build cannot know the width, so CSS alone opens the first stage in
  // a row and none in a column, and the script then agrees with it.
  test("shows the first stage's details in the grid @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();

    await expect(homePage.howITest.details("Static SQL audit")).toBeVisible();
    await expect(homePage.howITest.stage("Static SQL audit")).toHaveCSS(
      "border-top-color",
      OLIVE,
    );
    await expect(
      homePage.howITest.stage("Static SQL audit").getByText("Viewing details"),
    ).toBeVisible();
  });

  test("shows no stage's details in a phone's column @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    for (const { title } of stages) {
      await expect(homePage.howITest.details(title)).toBeHidden();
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

    test("is one line with room to spare", async ({ page, homePage }) => {
      await homePage.goto();
      await page.evaluate(() => document.fonts.ready);
      const title = homePage.howITest.storyTitle;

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
// the cards standing side by side went, so only the visible points count.
// Since 2026-12-16 that column is a phone's alone.
test.describe("The track beside the stages", () => {
  test("draws no track where the cards stand two by two @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    await homePage.howITest.firstStageAt(400);
    await expect(homePage.howITest.stage("Static SQL audit")).toBeInViewport();
    await expect(homePage.howITest.points).toHaveCount(0);
    // Down to the narrowest width that still holds two cards a row: the
    // cards stand two by two there too since 2026-12-16, so the line stays
    // away. It used to come back at 991px, where they stacked. Beside a
    // phone's column it still runs, in the test below.
    for (const width of [991, 768]) {
      await page.setViewportSize({ width, height: 900 });
      await homePage.howITest.firstStageAt(400);

      await expect(homePage.howITest.points, `at ${width}px`).toHaveCount(0);
    }
  });

  test("runs down the margin beside the cards, following the reading line @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    await homePage.howITest.firstStageAt(700);
    await expect(homePage.howITest.points).toHaveCount(4);
    await expect
      .poll(() => homePage.howITest.pointsLit())
      .toEqual(["true", "false", "false", "false"]);
    // Each point beside its card, in the 16px margin on its left.
    const card = await homePage.howITest
      .stage("Static SQL audit")
      .boundingBox();
    const point = await homePage.howITest.points.first().boundingBox();
    expect(point!.x + point!.width).toBeLessThanOrEqual(card!.x);
    expect(point!.x).toBeGreaterThanOrEqual(0);
    // The last card's middle above the reading line: all four reached.
    await homePage.howITest.stage("Root-cause analysis").evaluate((button) => {
      const { top, height } = button.getBoundingClientRect();
      window.scrollTo({
        top: window.scrollY + top + height / 2 - window.innerHeight * 0.4,
        behavior: "instant",
      });
    });
    await expect
      .poll(() => homePage.howITest.pointsLit())
      .toEqual(["true", "true", "true", "true"]);
  });

  test("stands full, every point lit, with reduced motion @mobile", async ({
    page,
    homePage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await homePage.goto();

    await homePage.howITest.firstStageAt(880);
    await expect(homePage.howITest.points).toHaveCount(4);
    // Nothing marks a point unreached, so all show lit: the accent.
    await expect
      .poll(() => homePage.howITest.pointsLit())
      .toEqual([null, null, null, null]);
    await expect(homePage.howITest.points.first()).toHaveCSS(
      "background-color",
      OLIVE,
    );
  });
});
