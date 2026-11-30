import { test, expect } from "./fixtures";

test.describe("Skills & learning", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("groups skills as testing, automation, programming and learning, over three rows of tags", async ({
    page,
  }) => {
    // The four lists, then the three rows under them, each named by a
    // heading of its own since 2026-11-29.
    await expect(
      page
        .getByRole("region", { name: "Skills & learning" })
        .getByRole("heading", { level: 3 }),
    ).toHaveText([
      "Testing",
      "Automation",
      "Programming",
      "Learning",
      "Test types",
      "Tools",
      "Languages",
    ]);
  });

  test("names each list in the headings' colour, after a square of its own", async ({
    page,
  }) => {
    const skills = page.getByRole("region", { name: "Skills & learning" });
    const title = (name: string) =>
      skills.getByRole("heading", { name, exact: true });
    // The square is drawn by CSS, so it is read from the pseudo-element.
    const square = (name: string) =>
      title(name).evaluate((heading) => {
        const { backgroundColor, backgroundImage } = getComputedStyle(
          heading,
          "::before",
        );
        return { backgroundColor, backgroundImage };
      });

    // A heading in the headings' Plum Noir, no longer small coloured
    // capitals: the colours mark the name instead of colouring it.
    await expect(title("Testing")).toHaveCSS("color", "rgb(30, 18, 24)");
    await expect(title("Testing")).toHaveCSS("font-size", "22px");
    await expect(title("Testing")).toHaveCSS("text-transform", "none");
    // The accent for testing, the ink for code, half of each for
    // automation, which is both, and the muted plum for learning.
    expect(await square("Testing")).toMatchObject({
      backgroundColor: "rgb(77, 107, 20)",
    });
    expect(await square("Programming")).toMatchObject({
      backgroundColor: "rgb(30, 18, 24)",
    });
    expect(await square("Learning")).toMatchObject({
      backgroundColor: "rgb(87, 72, 80)",
    });
    const halves = (await square("Automation")).backgroundImage;
    expect(halves).toContain("rgb(77, 107, 20) 50%");
    expect(halves).toContain("rgb(30, 18, 24) 50%");

    // Learning stands apart on a soft card with a thin border: the band's
    // colour on the off-white page.
    const learning = skills
      .getByRole("list", { name: "Courses and certifications" })
      .locator("..");
    await expect(learning).toHaveCSS("background-color", "rgb(241, 237, 240)");
    await expect(learning).toHaveCSS("border-top-width", "1px");
    await expect(learning).toHaveCSS("border-top-left-radius", "24px");
  });

  test("comes right after Experience, with ISTQB next and the courses newest first", async ({
    page,
  }) => {
    const headings = await page
      .getByRole("main")
      .getByRole("heading", { level: 2 })
      .allTextContents();
    expect(headings.indexOf("Skills & learning")).toBe(
      headings.indexOf("Experience") + 1,
    );

    const courses = page
      .getByRole("region", { name: "Skills & learning" })
      .getByRole("list", { name: "Courses and certifications" })
      .getByRole("listitem");
    await expect(courses).toHaveCount(5);
    await expect(courses.nth(0)).toContainText(
      "ISTQB Certified Tester, Foundation Level",
    );
    await expect(courses.nth(0)).toContainText("Next");
    // The course I'm preparing for is tagged in the olive, with white words.
    const next = courses.nth(0).getByText("Next", { exact: true });
    await expect(next).toHaveCSS("background-color", "rgb(77, 107, 20)");
    await expect(next).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(courses.nth(1)).toContainText("2026");
    await expect(courses.nth(2)).toContainText("2025");
    await expect(courses.nth(3)).toContainText("2023 – now");
    await expect(courses.nth(3)).toContainText("LinkedIn Learning");
    await expect(courses.nth(4)).toContainText("2022");
    await expect(courses.nth(4)).toContainText("React School");
    // Courses and certifications only, no degree.
    await expect(
      page
        .getByRole("region", { name: "Skills & learning" })
        .getByText(/Master of|University, Toruń/),
    ).toHaveCount(0);
    // "Still learning" is no longer a section of its own.
    await expect(
      page.getByRole("region", { name: "Still learning" }),
    ).toHaveCount(0);
  });

  test("lists testing skills, data and SQL first", async ({ page }) => {
    const skills = page
      .getByRole("region", { name: "Skills & learning" })
      .getByRole("list", { name: "Testing skills" })
      .getByRole("listitem");

    await expect(skills).toHaveCount(5);
    await expect(skills.first()).toHaveText("ETL & data migration testing");
    await expect(skills.nth(1)).toHaveText(
      "Database testing & SQL reconciliation (T-SQL, SQL Server)",
    );
  });

  test("lists automation skills, Playwright first", async ({ page }) => {
    const skills = page
      .getByRole("region", { name: "Skills & learning" })
      .getByRole("list", { name: "Automation skills" })
      .getByRole("listitem");

    await expect(skills).toHaveCount(6);
    await expect(skills.first()).toHaveText("Playwright & TypeScript");
  });

  test("lists self-taught programming skills", async ({ page }) => {
    const skills = page
      .getByRole("region", { name: "Skills & learning" })
      .getByRole("list", { name: "Programming skills" })
      .getByRole("listitem");

    await expect(skills).toHaveCount(3);
    await expect(skills.first()).toHaveText(
      "JavaScript, React, Redux, TypeScript",
    );
  });

  test("lists the test types as tags, the six I have done", async ({
    page,
  }) => {
    const types = page
      .getByRole("region", { name: "Skills & learning" })
      .getByRole("list", { name: "Test types", exact: true })
      .getByRole("listitem");

    // The words a recruiter searches for, one tag each, in the user's own
    // order: only the types of testing he has done, since 2026-11-30. ETL
    // and data migration are in the Testing list instead.
    await expect(types).toHaveText([
      "Functional",
      "Regression",
      "Integration",
      "Accessibility",
      "End-to-end (E2E)",
      "API",
    ]);
  });

  test("lists the tools as tags", async ({ page }) => {
    const tools = page
      .getByRole("region", { name: "Skills & learning" })
      .getByRole("list", { name: "Tools", exact: true })
      .getByRole("listitem");

    await expect(tools.first()).toBeVisible();
    await expect(tools.filter({ hasText: "Azure DevOps" })).toHaveCount(1);
    await expect(tools.last()).toHaveText("Claude");
    // A tag: quiet words on a soft fill of its own, with round corners.
    await expect(tools.last()).toHaveCSS(
      "background-color",
      "rgb(241, 237, 240)",
    );
    await expect(tools.last()).toHaveCSS("color", "rgb(87, 72, 80)");
    await expect(tools.last()).toHaveCSS("border-top-left-radius", "14px");
  });

  test("lists the languages as tags, under the tools", async ({ page }) => {
    const skills = page.getByRole("region", { name: "Skills & learning" });
    const tools = skills.getByRole("list", { name: "Tools", exact: true });
    const languages = skills.getByRole("list", {
      name: "Languages",
      exact: true,
    });

    await expect(languages.getByRole("listitem")).toHaveText([
      "Polish (native)",
      "English (professional working proficiency)",
    ]);
    expect((await languages.boundingBox())!.y).toBeGreaterThan(
      (await tools.boundingBox())!.y,
    );
  });
});
