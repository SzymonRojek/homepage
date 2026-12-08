import type { Page } from "@playwright/test";
import { test, expect, themeSwitch } from "./fixtures";

const leads = [
  "I built this one",
  "I test what it writes",
  "I ask the questions",
  "I decide if it’s worth it",
];

const section = (page: Page) =>
  page.getByRole("region", { name: "How I use AI" });
// A row: its heading, then the agent's part and mine.
const row = (page: Page, lead: string) =>
  section(page).getByRole("heading", { level: 3, name: lead }).locator("..");
const agentPart = (page: Page, lead: string) =>
  row(page, lead)
    .getByRole("paragraph")
    .filter({ hasText: /^The agent / });
const myPart = (page: Page, lead: string) =>
  row(page, lead).getByRole("paragraph").filter({ hasText: /^Me / });

test.describe("How I use AI", () => {
  test("is the second section, under How I test", async ({ page }) => {
    await page.goto("./");

    // Second since 2026-11-27: the testing method opens the page now.
    const headings = page.getByRole("main").getByRole("heading", { level: 2 });
    await expect(headings.nth(1)).toHaveText("How I use AI");

    await expect(section(page)).toContainText("The judgement is mine");
    // Four rows, all open, titled by their leads alone, strongest claim
    // first (2026-11-21). An accordion for a day (2026-12-01), dropped at
    // the user's word: nothing to press here. No numbers, no labels and no
    // ticked list, unlike How I test.
    await expect(section(page).getByRole("heading", { level: 3 })).toHaveText(
      leads,
    );
    await expect(section(page).getByRole("button")).toHaveCount(0);
    await expect(section(page).getByRole("list")).toHaveCount(0);
    for (const lead of leads) {
      await expect(agentPart(page, lead)).toBeVisible();
      await expect(myPart(page, lead)).toBeVisible();
    }
    await expect(myPart(page, leads[0])).toContainText(
      "It caught a real undeclared change",
    );
    await expect(myPart(page, leads[3])).toContainText(
      "writing the test by hand is faster",
    );
  });

  test("says what I did myself, and nothing more", async ({ page }) => {
    await page.goto("./");

    // Built: the spec-change check. Tested: the agent pilot others built.
    await expect(section(page)).toContainText(
      "I built this agent and pipeline",
    );
    await expect(section(page)).toContainText("a pilot our engineers built");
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

    // Light: How I test is the page's own off-white, right under the
    // plum-tinted hero, and this section a pale Wasabi, light as every
    // section is since 2026-12-08 (Plum Noir from 2026-11-29 until then).
    await expect(band("How I test")).toHaveCSS(
      "background-color",
      "rgb(250, 249, 250)",
    );
    await expect(band("How I use AI")).toHaveCSS(
      "background-color",
      "rgb(234, 240, 194)",
    );

    await themeSwitch(page).click();
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(34, 22, 29)",
    );
    // Dark: How I test is the page's own dark plum, and this band a step
    // up from it.
    await expect(band("How I test")).toHaveCSS(
      "background-color",
      "rgb(34, 22, 29)",
    );
    await expect(band("How I use AI")).toHaveCSS(
      "background-color",
      "rgb(58, 41, 51)",
    );
  });

  test("gives the agent and me two voices, parted by hairlines alone", async ({
    page,
  }) => {
    await page.goto("./");

    const agent = agentPart(page, leads[0]);
    const me = myPart(page, leads[0]);
    const lead = section(page).getByRole("heading", { name: leads[0] });
    const marked = section(page).getByText("mine", { exact: true });

    // The machine's voice: the system's monospace, small, in the quieter
    // colour (the muted ink, 7.3:1 on the pale Wasabi), as the CI terminal
    // in Projects.
    await expect(agent).toHaveCSS("font-family", /mono|Menlo|Consolas/i);
    await expect(agent).toHaveCSS("font-size", "14px");
    await expect(agent).toHaveCSS("color", "rgb(87, 72, 80)");
    // Mine: the page's own face, larger, in the ink at full strength.
    await expect(me).toHaveCSS("font-family", /Poppins/);
    await expect(me).not.toHaveCSS("font-family", /mono/i);
    await expect(me).toHaveCSS("color", "rgb(30, 18, 24)");
    await expect(lead).toHaveCSS("color", "rgb(30, 18, 24)");
    // No card on my side any more: straight on the band.
    await expect(me).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(me).toHaveCSS("padding-left", "0px");
    // The rows are parted by a hairline and nothing else.
    const firstRow = row(page, leads[0]);
    await expect(firstRow).toHaveCSS("border-top-width", "1px");
    await expect(firstRow).toHaveCSS("border-top-style", "solid");
    await expect(firstRow).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(firstRow).toHaveCSS("box-shadow", "none");
    // "mine" in the big line stands on a block of the accent: the olive
    // with white letters, as "green" in the hero.
    await expect(marked).toHaveCSS("display", "inline-block");
    await expect(marked).toHaveCSS("background-color", "rgb(77, 107, 20)");
    await expect(marked).toHaveCSS("color", "rgb(255, 255, 255)");

    await themeSwitch(page).click();
    // Dark: the same two voices on the band a step up from the page, white
    // and the muted plum, and "mine" on Wasabi with the page's colour.
    await expect(agent).toHaveCSS("color", "rgb(184, 170, 178)");
    await expect(me).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(lead).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(marked).toHaveCSS("background-color", "rgb(217, 228, 54)");
    await expect(marked).toHaveCSS("color", "rgb(34, 22, 29)");
  });

  test("@desktop sets each row in three columns, under the column names once", async ({
    page,
  }) => {
    await page.goto("./");

    const lead = section(page).getByRole("heading", { name: leads[0] });
    const agentBox = (await agentPart(page, leads[0]).boundingBox())!;
    const meBox = (await myPart(page, leads[0]).boundingBox())!;
    const leadBox = (await lead.boundingBox())!;
    // Side by side: the lead, then the agent's part, then mine.
    expect(leadBox.x + leadBox.width).toBeLessThan(agentBox.x);
    expect(agentBox.x + agentBox.width).toBeLessThan(meBox.x);
    // The names stand once over the columns, "Me" in the accent (aria-
    // hidden, so found by test id); in the rows they are for screen readers
    // only.
    const columns = page.getByTestId("how-i-use-ai-columns");
    await expect(columns).toBeVisible();
    await expect(columns).toHaveText("The agentMe");
    await expect(columns.getByText("The agent", { exact: true })).toHaveCSS(
      "color",
      "rgb(87, 72, 80)",
    );
    await expect(columns.getByText("Me", { exact: true })).toHaveCSS(
      "color",
      "rgb(77, 107, 20)",
    );
    const hiddenName = myPart(page, leads[0]).getByText("Me", { exact: true });
    await expect(hiddenName).toHaveCSS("position", "absolute");
    await expect(hiddenName).toHaveCSS("width", "1px");
  });

  test("@mobile stacks each row, each part under its name, Me in the accent", async ({
    page,
  }) => {
    await page.goto("./");

    const agent = agentPart(page, leads[0]);
    const me = myPart(page, leads[0]);
    // Stacked: mine under the agent's.
    const agentBox = (await agent.boundingBox())!;
    const meBox = (await me.boundingBox())!;
    expect(meBox.y).toBeGreaterThan(agentBox.y + agentBox.height - 1);
    // Each part shows its own name above it; the column names are gone.
    const agentName = agent.getByText("The agent", { exact: true });
    const meName = me.getByText("Me", { exact: true });
    await expect(agentName).toBeVisible();
    await expect(meName).toBeVisible();
    await expect(agentName).toHaveCSS("color", "rgb(87, 72, 80)");
    await expect(meName).toHaveCSS("color", "rgb(77, 107, 20)");
    await expect(meName).toHaveCSS("position", "static");
    await expect(page.getByTestId("how-i-use-ai-columns")).toBeHidden();
  });
});
