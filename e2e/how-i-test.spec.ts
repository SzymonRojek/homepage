import { test, expect, themeSwitch } from "./fixtures";

test.describe("How I test", () => {
  test("shows the migration testing approach before the job", async ({
    page,
  }) => {
    await page.goto("./");

    const section = page.getByRole("region", { name: "How I test" });
    // My story opens the section, before the method.
    const story = section.getByRole("article", {
      name: "Beyond the obvious bugs",
    });
    await expect(story).toBeVisible();
    expect((await story.boundingBox())!.y).toBeLessThan(
      (await section
        .getByRole("list", { name: "How I test a data migration" })
        .boundingBox())!.y,
    );
    await expect(
      section
        .getByRole("list", { name: "How I test a data migration" })
        .getByRole("heading", { level: 3 }),
    ).toHaveCount(3);
    await expect(section).toContainText("field-by-field values");
    await expect(section).toContainText("stored procedures");
    // The story in my own words.
    await expect(
      section.getByRole("article", { name: "Beyond the obvious bugs" }),
    ).toContainText("walked through tricky cases with the developer");
    // "obvious" is marked by its colour alone, the olive accent: no marker
    // stands behind it since 2026-11-29.
    const marked = story.getByText("obvious", { exact: true });
    await expect(marked).toHaveCSS("color", "rgb(77, 107, 20)");
    await expect(marked).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

    // The first section, right under the hero, since 2026-11-27.
    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }).first(),
    ).toHaveText("How I test");
  });

  test("marks each stage with a plum arrow and each point with an accent tick, in both themes", async ({
    page,
  }) => {
    await page.goto("./");

    const lastStage = page
      .getByRole("list", { name: "How I test a data migration" })
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 3 }) })
      .last();
    // Both are drawn by CSS, so they are read from the pseudo-elements: the
    // arrow on the divider before the stage, and the tick before its first
    // point.
    const marks = () =>
      lastStage.evaluate((stage) => {
        const arrow = getComputedStyle(stage, "::before");
        const point = stage.querySelector("li")!;
        const tick = getComputedStyle(point, "::before");
        return {
          arrow: {
            background: arrow.backgroundColor,
            color: arrow.color,
            width: arrow.width,
            height: arrow.height,
            radius: arrow.borderTopLeftRadius,
          },
          // Half the disc hangs over the divider: over the left edge where
          // the stages stand side by side, over the top one where they stack.
          arrowOffsets: [arrow.left, arrow.top],
          tick: {
            background: tick.backgroundColor,
            color: tick.color,
            width: tick.width,
            height: tick.height,
            radius: tick.borderTopLeftRadius,
          },
          tickColumn: getComputedStyle(point).gridTemplateColumns,
        };
      });
    // White on the muted plum, and the accent's tick, the green of a passing
    // test: white on the olive in the light theme, plum black on Wasabi in
    // the dark, where the arrow's plum steps down to the dark lines'. Each
    // theme has its own since 2026-11-30.
    const expected = {
      arrow: {
        background: "rgb(87, 72, 80)",
        color: "rgb(255, 255, 255)",
        width: "34px",
        height: "34px",
        radius: "50%",
      },
      tick: {
        background: "rgb(77, 107, 20)",
        color: "rgb(255, 255, 255)",
        width: "20px",
        height: "20px",
        radius: "50%",
      },
    };
    const expectedDark = {
      arrow: {
        background: "rgb(58, 43, 52)",
        color: "rgb(255, 255, 255)",
        width: "34px",
        height: "34px",
        radius: "50%",
      },
      tick: {
        background: "rgb(217, 228, 54)",
        color: "rgb(20, 14, 18)",
        width: "20px",
        height: "20px",
        radius: "50%",
      },
    };

    const light = await marks();
    expect(light).toMatchObject(expected);
    expect(light.arrowOffsets).toContain("-17px");
    expect(light.tickColumn).toMatch(/^30px /);

    await themeSwitch(page).click();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(20, 14, 18)",
    );
    expect(await marks()).toMatchObject(expectedDark);
  });

  test("starts the bug level with the section's first line", async ({
    page,
  }) => {
    await page.goto("./");

    const { title, bug } = await page
      .getByRole("region", { name: "How I test" })
      .evaluate((section) => {
        // The drawing itself, not the empty space of the rotated SVG.
        const ink = Array.from(
          section.querySelectorAll(":scope > svg *"),
          (shape) => shape.getBoundingClientRect(),
        ).filter(({ height }) => height > 0);
        return {
          // The story's title opens the section: its h2 is off screen.
          title: section.querySelector("h3")!.getBoundingClientRect().top,
          bug: Math.min(...ink.map(({ top }) => top)),
        };
      });
    expect(Math.abs(bug - title)).toBeLessThan(2);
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
