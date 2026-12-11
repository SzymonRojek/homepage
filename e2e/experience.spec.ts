import { test, expect, inView, pauseClock } from "./fixtures";

test.describe("Experience", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("shows the current job in six points", async ({ homePage }) => {
    const experience = homePage.experience.root;
    await expect(
      experience.getByRole("heading", { name: "Test Engineer" }),
    ).toBeVisible();
    // The period once, in the label over the section (since 2026-12-02):
    // the job itself no longer repeats it.
    await expect(experience.getByText(/Nov 2022 – Dec 2026/)).toHaveText(
      "Experience · Nov 2022 – Dec 2026",
    );
    // The company, and where on its own line under it, a little smaller
    // (since 2026-12-02).
    const company = experience.getByText("Equiniti", { exact: true });
    const place = experience.getByText("Worthing, UK", { exact: true });
    await expect(company).toBeVisible();
    await expect(place).toBeVisible();
    const companyBox = (await company.boundingBox())!;
    const placeBox = (await place.boundingBox())!;
    expect(placeBox.y).toBeGreaterThanOrEqual(
      companyBox.y + companyBox.height - 1,
    );
    expect(Math.abs(placeBox.x - companyBox.x)).toBeLessThanOrEqual(1);
    const size = (found: typeof company) =>
      found.evaluate((element) =>
        parseFloat(getComputedStyle(element).fontSize),
      );
    expect(await size(place)).toBeLessThan(await size(company));
    // Six: the Power BI point came over from the CV on 2026-11-21, and the
    // regulatory one from the Data QA CV on 2026-11-27.
    await expect(homePage.experience.points).toHaveCount(6);
    await expect(
      homePage.experience.points.filter({
        hasText: "data protection requirements",
      }),
    ).toHaveCount(1);
    await expect(
      homePage.experience.points.filter({ hasText: "Power BI" }),
    ).toHaveCount(1);
    // The section opens on a fact in large type, its key words marked;
    // without the years since 2026-12-02 (the bio says "Four years").
    await expect(experience).toContainText("Financial data migration");
    await expect(experience).not.toContainText("4 years");
    const marked = homePage.experience.marked.filter({
      hasText: "data migration",
    });
    await expect(marked).toBeVisible();
    // Marked by their colour alone, the olive accent: no marker stands
    // behind the words since 2026-11-29.
    await expect(marked).toHaveCSS("color", "rgb(77, 107, 20)");
    await expect(marked).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("sets the job on the plum-tinted band and the points on olive dots", async ({
    homePage,
  }) => {
    const experience = homePage.experience.root;

    await expect(experience).toHaveCSS(
      "background-color",
      "rgb(237, 230, 234)",
    );
    // A rule only parts one job from the next, so the first has none above.
    await expect(homePage.experience.jobs.first()).toHaveCSS(
      "border-top-width",
      "0px",
    );
    // Each point's dot is drawn by CSS, so it is read from the pseudo-element.
    const dot = await homePage.experience.points.first().evaluate((point) => {
      const { backgroundColor, borderTopLeftRadius, height, width } =
        getComputedStyle(point, "::before");
      return { backgroundColor, borderTopLeftRadius, height, width };
    });
    expect(dot).toEqual({
      backgroundColor: "rgb(77, 107, 20)",
      borderTopLeftRadius: "50%",
      height: "10px",
      width: "10px",
    });
  });

  test("doesn't repeat what How I test already says", async ({ homePage }) => {
    const experience = homePage.experience.root;

    await expect(
      experience.getByText(/mapping documents and transformation rules/),
    ).toHaveCount(0);
    await expect(experience.getByText(/Trace defects/)).toHaveCount(0);
  });

  test("shows only the job: education and languages live elsewhere", async ({
    homePage,
  }) => {
    const experience = homePage.experience.root;

    await expect(experience.getByText("ISTQB")).toHaveCount(0);
    await expect(experience.getByText("Polish")).toHaveCount(0);
    await expect(experience.getByText("Interests")).toHaveCount(0);
  });
});

// The small label over the big line (since 2026-12-02): the section's name
// and the job's period, which decode into place once as it comes into
// view. The words are in the page throughout; the glyphs are drawn over
// them for a moment (data-shown). The clock is the page's own, run by hand,
// so the moment can be caught.
test.describe("Experience's label", () => {
  const words = "Experience · Nov 2022 – Dec 2026";

  test("decodes into its words once, as it comes into view", async ({
    page,
    homePage,
  }) => {
    await page.clock.install();
    await homePage.goto();
    const label = homePage.experience.label(words);

    // Below the window, it waits as its words.
    await expect(label).not.toHaveAttribute("data-shown");
    await label.scrollIntoViewIfNeeded();
    // In view: glyphs over the words, as many as the words, in the
    // system's monospace, while the words stay for screen readers.
    await expect(async () => {
      await page.clock.runFor(50);
      await expect(label).toHaveAttribute("data-shown", /^.{32}$/, {
        timeout: 100,
      });
    }).toPass();
    await expect(label).not.toHaveAttribute("data-shown", words);
    await expect(label).toHaveText(words);
    await expect(label).toHaveCSS("font-family", /mono|Menlo|Consolas/i);
    // Then the words alone, for good.
    await page.clock.runFor(1500);
    await expect(label).not.toHaveAttribute("data-shown");
    await expect(label).toHaveCSS("color", "rgb(77, 107, 20)");
  });

  test("shows its words at once with reduced motion", async ({
    page,
    homePage,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await homePage.goto();
    await pauseClock(page);
    const label = homePage.experience.label(words);

    await label.scrollIntoViewIfNeeded();
    // Half of it in view, when it would start to decode. With the clock
    // stopped, a decoding that ran against the setting could not end while
    // the check below waits.
    await inView(label, 0.5);
    await page.clock.runFor(300);
    await expect(label).not.toHaveAttribute("data-shown");
    await expect(label).toHaveText(words);
  });
});
