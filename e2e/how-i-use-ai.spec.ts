import { test, expect, themeSwitch } from "./fixtures";

test.describe("How I use AI", () => {
  test("is the second section, under How I test", async ({ page }) => {
    await page.goto("./");

    // Second since 2026-11-27: the testing method opens the page now.
    const headings = page.getByRole("main").getByRole("heading", { level: 2 });
    await expect(headings.nth(1)).toHaveText("How I use AI");

    const section = page.getByRole("region", { name: "How I use AI" });
    await expect(section).toContainText("The judgement is mine");
    // The two columns, as a table, not the ticked stages of How I test.
    const table = section.getByRole("table", {
      name: "What the agent does, and what I do",
    });
    await expect(table.getByRole("columnheader")).toHaveText([
      "The agent",
      "Me",
    ]);
    await expect(table.getByRole("row")).toHaveCount(5);
    await expect(section.getByRole("list")).toHaveCount(0);
    // Each of my answers opens on a short lead, strongest claim first
    // (2026-11-21): the check I built leads, deciding whether to use an
    // agent at all closes.
    await expect(table.getByRole("strong")).toHaveText([
      "I built this one",
      "I test what it writes",
      "I ask the questions",
      "I decide if it’s worth it",
    ]);
  });

  test("says what I did myself, and nothing more", async ({ page }) => {
    await page.goto("./");

    const section = page.getByRole("region", { name: "How I use AI" });
    // Built: the spec-change check. Tested: the agent pilot others built.
    await expect(section).toContainText(
      "I built it: the agent instructions and the pipeline",
    );
    await expect(section).toContainText(
      "our engineers built and released to us",
    );
    // The false claim this section replaced must not come back anywhere.
    await expect(page.getByRole("main")).not.toContainText(
      "agentic testing procedures",
    );
    // Clients, internal tools and systems stay confidential.
    await expect(page.getByRole("main")).not.toContainText(
      /TestPilot|Broadridge|SharePoint/,
    );
  });

  test("is the page's one strong band, under How I test on the page's own colour, in both themes", async ({
    page,
  }) => {
    await page.goto("./");

    const band = (name: string) => page.getByRole("region", { name });

    // Light: How I test is the page's own white, right under the lavender
    // hero, and this section is the brand blue, the one strong band on the
    // page (the redesign of 2026-11-29; until then sand over white).
    await expect(band("How I test")).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );
    await expect(band("How I use AI")).toHaveCSS(
      "background-color",
      "rgb(75, 102, 254)",
    );

    await themeSwitch(page).click();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(6, 13, 49)",
    );
    // Dark: How I test is the page's own navy, and this band the dark blue.
    await expect(band("How I test")).toHaveCSS(
      "background-color",
      "rgb(6, 13, 49)",
    );
    await expect(band("How I use AI")).toHaveCSS(
      "background-color",
      "rgb(22, 43, 162)",
    );
  });

  test("sets the agent's side straight on the band and mine on a card", async ({
    page,
  }) => {
    await page.goto("./");

    const section = page.getByRole("region", { name: "How I use AI" });
    const table = section.getByRole("table");
    const firstPair = table
      .getByRole("row")
      .filter({ hasText: "I built this one" });
    const agent = firstPair.getByRole("cell").first();
    // The card is the element that holds my answer, inside my cell.
    const card = firstPair.getByText("so I built it: the agent instructions");
    const lead = firstPair.getByRole("strong");
    const marked = section.getByText("mine", { exact: true });
    const columnName = table.getByRole("columnheader", { name: "The agent" });

    // Every word on the band is white at full strength: on the light
    // theme's blue it is 4.53:1, so nothing there may be muted.
    await expect(agent).toHaveCSS("color", "rgb(255, 255, 255)");
    // The column names are small and semibold in the page's own face, no
    // longer monospace capitals.
    await expect(columnName).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(columnName).toHaveCSS("font-size", "14px");
    await expect(columnName).toHaveCSS("font-weight", "600");
    await expect(columnName).toHaveCSS("text-transform", "none");
    await expect(columnName).toHaveCSS("font-family", /Poppins/);
    await expect(columnName).not.toHaveCSS("font-family", /mono/i);
    // "mine" in the big line stands on a block of mint, with navy letters.
    await expect(marked).toHaveCSS("display", "inline-block");
    await expect(marked).toHaveCSS("background-color", "rgb(101, 251, 210)");
    await expect(marked).toHaveCSS("color", "rgb(0, 28, 74)");
    // My side: a white card with the page's own ink, rounded like every
    // card, and no rule down its left edge any more.
    await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(card).toHaveCSS("color", "rgb(0, 0, 0)");
    await expect(card).toHaveCSS("border-top-left-radius", "24px");
    await expect(card).toHaveCSS("border-left-width", "0px");
    await expect(lead).toHaveCSS("color", "rgb(0, 28, 74)");

    await themeSwitch(page).click();
    // Dark: the card takes the page's own navy, on the dark-blue band.
    await expect(card).toHaveCSS("background-color", "rgb(6, 13, 49)");
    await expect(card).toHaveCSS("color", "rgb(230, 233, 251)");
    await expect(lead).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(agent).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(marked).toHaveCSS("background-color", "rgb(101, 251, 210)");
    await expect(marked).toHaveCSS("color", "rgb(0, 28, 74)");
  });

  test("@mobile stacks each pair, with its column name above it", async ({
    page,
  }) => {
    await page.goto("./");

    const firstRow = page
      .getByRole("region", { name: "How I use AI" })
      .getByRole("row")
      .nth(1);
    const [agent, me] = await firstRow.getByRole("cell").all();
    // Stacked, not side by side: mine sits below the agent's.
    const agentBox = (await agent.boundingBox())!;
    const meBox = (await me.boundingBox())!;
    expect(meBox.y).toBeGreaterThan(agentBox.y + agentBox.height - 1);
    // The headings are off screen when stacked, so each cell carries its own.
    await expect(agent).toHaveAttribute("data-column", "The agent");
    await expect(me).toHaveAttribute("data-column", "Me");
    // The label is small and semibold in the band's white and the page's
    // own face: no monospace capitals since 2026-11-29.
    const label = await agent.evaluate((cell) => {
      const { color, fontFamily, fontSize, fontWeight, textTransform } =
        getComputedStyle(cell, "::before");
      return { color, fontFamily, fontSize, fontWeight, textTransform };
    });
    expect(label).toMatchObject({
      color: "rgb(255, 255, 255)",
      fontSize: "14px",
      fontWeight: "600",
      textTransform: "none",
    });
    expect(label.fontFamily).toContain("Poppins");
    expect(label.fontFamily).not.toMatch(/mono/i);
  });
});
