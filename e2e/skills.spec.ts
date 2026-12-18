import { test, expect } from "./fixtures";
import { WHITE, SURFACE, PLUM_NOIR, INK_MUTED, OLIVE } from "./data/colours";

test.describe("Skills & learning", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("groups skills as testing, automation, programming and learning, over three rows of tags", async ({
    homePage,
  }) => {
    // The four lists, then the three rows under them, each named by a
    // heading of its own since 2026-11-29.
    await expect(homePage.skills.headings).toHaveText([
      "Testing",
      "Automation",
      "Programming",
      "Learning",
      "Test scope & types",
      "Tools",
      "Languages",
    ]);
  });

  test("names each list in the headings' colour, after a square of its own", async ({
    homePage,
  }) => {
    // A heading in the headings' Plum Noir, no longer small coloured
    // capitals: the colours mark the name instead of colouring it.
    await expect(homePage.skills.heading("Testing")).toHaveCSS(
      "color",
      PLUM_NOIR,
    );
    await expect(homePage.skills.heading("Testing")).toHaveCSS(
      "font-size",
      "22px",
    );
    await expect(homePage.skills.heading("Testing")).toHaveCSS(
      "text-transform",
      "none",
    );
    // The accent for testing, the ink for code, half of each for
    // automation, which is both, and the muted plum for learning.
    expect(await homePage.skills.square("Testing")).toMatchObject({
      backgroundColor: OLIVE,
    });
    expect(await homePage.skills.square("Programming")).toMatchObject({
      backgroundColor: PLUM_NOIR,
    });
    expect(await homePage.skills.square("Learning")).toMatchObject({
      backgroundColor: INK_MUTED,
    });
    const halves = (await homePage.skills.square("Automation")).backgroundImage;
    expect(halves).toContain("rgb(77, 107, 20) 50%");
    expect(halves).toContain("rgb(30, 18, 24) 50%");

    // Learning stands apart on a soft card with a thin border: the band's
    // colour on the off-white page.
    const learning = homePage.skills.learningCard;
    await expect(learning).toHaveCSS("background-color", SURFACE);
    await expect(learning).toHaveCSS("border-top-width", "1px");
    await expect(learning).toHaveCSS("border-top-left-radius", "24px");
  });

  test("comes right after Experience, with ISTQB next and the courses newest first", async ({
    homePage,
  }) => {
    const headings = await homePage.main
      .getByRole("heading", { level: 2 })
      .allTextContents();
    expect(headings.indexOf("Skills & learning")).toBe(
      headings.indexOf("Experience") + 1,
    );

    const courses = homePage.skills.courses;
    await expect(courses).toHaveCount(5);
    await expect(courses.nth(0)).toContainText(
      "ISTQB Certified Tester, Foundation Level",
    );
    await expect(courses.nth(0)).toContainText("Next");
    // The course I'm preparing for is tagged in the olive, with white words.
    const next = courses.nth(0).getByText("Next", { exact: true });
    await expect(next).toHaveCSS("background-color", OLIVE);
    await expect(next).toHaveCSS("color", WHITE);
    await expect(courses.nth(1)).toContainText("2026");
    await expect(courses.nth(2)).toContainText("2025");
    await expect(courses.nth(3)).toContainText("2023 – now");
    await expect(courses.nth(3)).toContainText("LinkedIn Learning");
    await expect(courses.nth(4)).toContainText("2022");
    await expect(courses.nth(4)).toContainText("React School");
    // Courses and certifications only, no degree.
    await expect(
      homePage.skills.root.getByText(/Master of|University, Toruń/),
    ).toHaveCount(0);
    // "Still learning" is no longer a section of its own.
    await expect(homePage.section("Still learning")).toHaveCount(0);
  });

  test("lists testing skills, data and SQL first", async ({ homePage }) => {
    const skills = homePage.skills.items("Testing skills");

    await expect(skills).toHaveCount(5);
    await expect(skills.first()).toHaveText("ETL & data migration testing");
    await expect(skills.nth(1)).toHaveText(
      "Database testing & SQL reconciliation (T-SQL, SQL Server)",
    );
  });

  test("lists automation skills, Playwright first", async ({ homePage }) => {
    const skills = homePage.skills.items("Automation skills");

    await expect(skills).toHaveCount(6);
    await expect(skills.first()).toHaveText("Playwright & TypeScript");
  });

  test("lists self-taught programming skills", async ({ homePage }) => {
    const skills = homePage.skills.items("Programming skills");

    await expect(skills).toHaveCount(3);
    await expect(skills.first()).toHaveText(
      "JavaScript, React, Redux, TypeScript",
    );
  });

  test("lists the test scope and types as tags, the six I have done", async ({
    homePage,
  }) => {
    const types = homePage.skills.items("Test scope & types", { exact: true });

    // The words a recruiter searches for, one tag each, in the user's own
    // order: only the testing he has done, since 2026-11-30. ETL and data
    // migration are in the Testing list instead. Since 2026-12-18 each tag
    // says in brackets what kind of thing it is, as a test strategy does:
    // "Functional" and "Integration" are not the same sort of word, and a
    // QA reader knows it.
    await expect(types).toHaveText([
      "Functional (test type)",
      "Accessibility (non-functional type)",
      "Integration (test level)",
      "System / End-to-end (test level)",
      "Regression & confirmation (change-related)",
      "API (interface layer)",
    ]);
  });

  test("lists the tools as tags", async ({ homePage }) => {
    const tools = homePage.skills.items("Tools", { exact: true });

    await expect(tools.first()).toBeVisible();
    await expect(tools.filter({ hasText: "Azure DevOps" })).toHaveCount(1);
    await expect(tools.last()).toHaveText("Claude");
    // A tag: quiet words on a soft fill of its own, with round corners.
    await expect(tools.last()).toHaveCSS("background-color", SURFACE);
    await expect(tools.last()).toHaveCSS("color", INK_MUTED);
    await expect(tools.last()).toHaveCSS("border-top-left-radius", "14px");
  });

  test("lists the languages as tags, under the tools", async ({ homePage }) => {
    const tools = homePage.skills.list("Tools", { exact: true });
    const languages = homePage.skills.list("Languages", { exact: true });

    await expect(languages.getByRole("listitem")).toHaveText([
      "Polish (native)",
      "English (professional working proficiency)",
    ]);
    expect((await languages.boundingBox())!.y).toBeGreaterThan(
      (await tools.boundingBox())!.y,
    );
  });
});
