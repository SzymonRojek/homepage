import { test, expect } from "./fixtures";

test.describe("Experience", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("shows the current job in six points", async ({ page }) => {
    const experience = page.getByRole("region", { name: "Experience" });
    await expect(
      experience.getByRole("heading", { name: "Test Engineer" }),
    ).toBeVisible();
    await expect(experience.getByText("Nov 2022 – Dec 2026")).toBeVisible();
    await expect(experience.getByText("Equiniti, Worthing")).toBeVisible();
    // Six: the Power BI point came over from the CV on 2026-11-21, and the
    // regulatory one from the Data QA CV on 2026-11-27.
    await expect(experience.getByRole("listitem")).toHaveCount(6);
    await expect(
      experience
        .getByRole("listitem")
        .filter({ hasText: "data protection requirements" }),
    ).toHaveCount(1);
    await expect(
      experience.getByRole("listitem").filter({ hasText: "Power BI" }),
    ).toHaveCount(1);
    // The section opens on a fact in large type, its key words marked.
    await expect(experience).toContainText(
      "4 years in financial data migration",
    );
    const marked = experience
      .locator("mark")
      .filter({ hasText: "data migration" });
    await expect(marked).toBeVisible();
    // Marked by their colour alone, the olive accent: no marker stands
    // behind the words since 2026-11-29.
    await expect(marked).toHaveCSS("color", "rgb(77, 107, 20)");
    await expect(marked).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("sets the job on the plum-tinted band, the period as a label and the points on olive dots", async ({
    page,
  }) => {
    const experience = page.getByRole("region", { name: "Experience" });

    await expect(experience).toHaveCSS(
      "background-color",
      "rgb(241, 237, 240)",
    );
    // The period is a small rounded label in the card colour, no longer
    // bold.
    const period = experience.getByText("Nov 2022 – Dec 2026");
    await expect(period).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(period).toHaveCSS("border-top-left-radius", "12px");
    await expect(period).toHaveCSS("font-weight", "400");
    // A rule only parts one job from the next, so the first has none above.
    await expect(experience.getByRole("article").first()).toHaveCSS(
      "border-top-width",
      "0px",
    );
    // Each point's dot is drawn by CSS, so it is read from the pseudo-element.
    const dot = await experience
      .getByRole("listitem")
      .first()
      .evaluate((point) => {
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

  test("doesn't repeat what How I test already says", async ({ page }) => {
    const experience = page.getByRole("region", { name: "Experience" });

    await expect(
      experience.getByText(/mapping documents and transformation rules/),
    ).toHaveCount(0);
    await expect(experience.getByText(/Trace defects/)).toHaveCount(0);
  });

  test("shows only the job: education and languages live elsewhere", async ({
    page,
  }) => {
    const experience = page.getByRole("region", { name: "Experience" });

    await expect(experience.getByText("ISTQB")).toHaveCount(0);
    await expect(experience.getByText("Polish")).toHaveCount(0);
    await expect(experience.getByText("Interests")).toHaveCount(0);
  });
});
