import { test, expect } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  PAGE,
  WASABI_MIST,
  PLUM_NOIR,
  INK_MUTED,
  OLIVE,
  WASABI,
  NIGHT,
  NIGHT_AI,
} from "./data/colours";

// The veil over the photograph How I use AI opens on: Plum Noir, the one
// colour both themes share, at 0.55.
const VEIL = "rgba(48, 35, 43, 0.55)";

const leads = [
  "I built this one",
  "I test what it writes",
  "I ask the questions",
  "I decide if it’s worth it",
];

test.describe("How I use AI", () => {
  test("is the second section, under How I test", async ({ homePage }) => {
    await homePage.goto();

    // Second since 2026-11-27: the testing method opens the page now.
    const headings = homePage.main.getByRole("heading", { level: 2 });
    await expect(headings.nth(1)).toHaveText("How I use AI");

    await expect(homePage.howIUseAI.root).toContainText(
      "The judgement is mine",
    );
    // Four rows, all open, titled by their leads alone, strongest claim
    // first (2026-11-21). An accordion for a day (2026-12-01), dropped at
    // the user's word: nothing to press here. No numbers, no labels and no
    // ticked list, unlike How I test.
    await expect(homePage.howIUseAI.leads).toHaveText(leads);
    await expect(homePage.howIUseAI.root.getByRole("button")).toHaveCount(0);
    await expect(homePage.howIUseAI.root.getByRole("list")).toHaveCount(0);
    for (const lead of leads) {
      await expect(homePage.howIUseAI.agentPart(lead)).toBeVisible();
      await expect(homePage.howIUseAI.myPart(lead)).toBeVisible();
    }
    await expect(homePage.howIUseAI.myPart(leads[0])).toContainText(
      "It caught a real undeclared change",
    );
    await expect(homePage.howIUseAI.myPart(leads[3])).toContainText(
      "writing the test by hand is faster",
    );
  });

  test("says what I did myself, and nothing more", async ({ homePage }) => {
    await homePage.goto();

    // Built: the spec-change check. Tested: the agent pilot others built.
    await expect(homePage.howIUseAI.root).toContainText(
      "I built this agent and pipeline",
    );
    await expect(homePage.howIUseAI.root).toContainText(
      "a pilot our engineers built",
    );
    // The false claim this section replaced must not come back anywhere.
    await expect(homePage.main).not.toContainText("agentic testing procedures");
    // Clients, internal tools and systems stay confidential.
    await expect(homePage.main).not.toContainText(
      /TestPilot|Broadridge|SharePoint/,
    );
  });

  test("is the page's one strong band, under How I test on the page's own colour, in both themes", async ({
    homePage,
  }) => {
    await homePage.goto();

    const band = (name: string) => homePage.section(name);

    // Light: How I test is the page's own off-white, right under the
    // plum-tinted hero, and this section a pale Wasabi, light as every
    // section is since 2026-12-08 (Plum Noir from 2026-11-29 until then).
    await expect(band("How I test")).toHaveCSS("background-color", PAGE);
    await expect(band("How I use AI")).toHaveCSS(
      "background-color",
      WASABI_MIST,
    );

    await homePage.footer.themeSwitch.click();
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    // Dark: How I test is the page's own dark plum, and this band a step
    // up from it.
    await expect(band("How I test")).toHaveCSS("background-color", NIGHT);
    await expect(band("How I use AI")).toHaveCSS("background-color", NIGHT_AI);
  });

  test("gives the agent and me two voices, parted by hairlines alone", async ({
    homePage,
  }) => {
    await homePage.goto();

    const agent = homePage.howIUseAI.agentPart(leads[0]);
    const me = homePage.howIUseAI.myPart(leads[0]);
    const lead = homePage.howIUseAI.lead(leads[0]);
    const marked = homePage.howIUseAI.marked;

    // The machine's voice: the system's monospace, small, in the quieter
    // colour (the muted ink, 7.3:1 on the pale Wasabi), as the CI terminal
    // in Projects.
    await expect(agent).toHaveCSS("font-family", /mono|Menlo|Consolas/i);
    await expect(agent).toHaveCSS("font-size", "14px");
    await expect(agent).toHaveCSS("color", INK_MUTED);
    // Mine: the page's own face, larger, in the ink at full strength.
    await expect(me).toHaveCSS("font-family", /Poppins/);
    await expect(me).not.toHaveCSS("font-family", /mono/i);
    await expect(me).toHaveCSS("color", PLUM_NOIR);
    await expect(lead).toHaveCSS("color", PLUM_NOIR);
    // No card on my side any more: straight on the band.
    await expect(me).toHaveCSS("background-color", TRANSPARENT);
    await expect(me).toHaveCSS("padding-left", "0px");
    // The rows are parted by a hairline and nothing else.
    const firstRow = homePage.howIUseAI.row(leads[0]);
    await expect(firstRow).toHaveCSS("border-top-width", "1px");
    await expect(firstRow).toHaveCSS("border-top-style", "solid");
    await expect(firstRow).toHaveCSS("background-color", TRANSPARENT);
    await expect(firstRow).toHaveCSS("box-shadow", "none");
    // "mine" in the big line stands on a block of the accent, as "green"
    // does in the hero. Since 2026-12-18 that line is on the photograph,
    // which is a dark block, so the accent is Wasabi with the dark page's
    // ink in both themes: the light theme's olive is 2.97:1 on Plum Noir.
    await expect(marked).toHaveCSS("display", "inline-block");
    await expect(marked).toHaveCSS("background-color", WASABI);
    await expect(marked).toHaveCSS("color", NIGHT);

    await homePage.footer.themeSwitch.click();
    // Dark: the same two voices on the band a step up from the page, white
    // and the muted plum, and "mine" on Wasabi with the page's colour.
    await expect(agent).toHaveCSS("color", "rgb(184, 170, 178)");
    await expect(me).toHaveCSS("color", WHITE);
    await expect(lead).toHaveCSS("color", WHITE);
    await expect(marked).toHaveCSS("background-color", WASABI);
    await expect(marked).toHaveCSS("color", NIGHT);
  });

  // The photograph of the two screens opens the section since 2026-12-18
  // (the user: make the second picture this section's hero, with the big
  // line on it and a wave along its bottom edge). It is a dark block, so
  // its words are white in both themes and the veil is the whole of their
  // contrast: axe reports text over a photograph as "needs review" and
  // never as a failure, so the weight is asserted here and the lines
  // themselves are measured glyph by glyph on the built page whenever the
  // frame, the crop, the veil or the words change.
  test("opens on the photograph, with the big line and its lead white on the veil in both themes", async ({
    homePage,
  }) => {
    await homePage.goto();

    const ai = homePage.howIUseAI;
    await expect(ai.shot).toBeVisible();
    await expect(ai.bandLine).toHaveText("The judgement is mine");
    await expect(ai.bandLead).toHaveText(
      "An agent drafts fast. Knowing what to keep is the part that took four years.",
    );
    await expect(ai.bandLine).toHaveCSS("color", WHITE);
    await expect(ai.bandLead).toHaveCSS("color", WHITE);
    // One flat Plum Noir veil, where the two photographs that open a page
    // carry a fall across them as well: one line of large type stands here,
    // against a headline, a bio and a header's links there.
    await expect.poll(() => ai.veilWeight()).toBe(VEIL);
    // The band ends in a swell inside itself, so the picture runs on behind
    // it and the section's own colour rises into it.
    await expect(homePage.wave("aiPhoto")).toBeVisible();

    await homePage.footer.themeSwitch.click();
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    await expect(ai.bandLine).toHaveCSS("color", WHITE);
    await expect(ai.bandLead).toHaveCSS("color", WHITE);
    await expect.poll(() => ai.veilWeight()).toBe(VEIL);
  });

  test("@desktop sets each row in three columns, under the column names once", async ({
    homePage,
  }) => {
    await homePage.goto();

    const lead = homePage.howIUseAI.lead(leads[0]);
    const agentBox = (await homePage.howIUseAI
      .agentPart(leads[0])
      .boundingBox())!;
    const meBox = (await homePage.howIUseAI.myPart(leads[0]).boundingBox())!;
    const leadBox = (await lead.boundingBox())!;
    // Side by side: the lead, then the agent's part, then mine.
    expect(leadBox.x + leadBox.width).toBeLessThan(agentBox.x);
    expect(agentBox.x + agentBox.width).toBeLessThan(meBox.x);
    // The names stand once over the columns, "Me" in the accent (aria-
    // hidden, so found by test id); in the rows they are for screen readers
    // only.
    const columns = homePage.howIUseAI.columns;
    await expect(columns).toBeVisible();
    await expect(columns).toHaveText("The agentMe");
    await expect(columns.getByText("The agent", { exact: true })).toHaveCSS(
      "color",
      INK_MUTED,
    );
    await expect(columns.getByText("Me", { exact: true })).toHaveCSS(
      "color",
      OLIVE,
    );
    const hiddenName = homePage.howIUseAI
      .myPart(leads[0])
      .getByText("Me", { exact: true });
    await expect(hiddenName).toHaveCSS("position", "absolute");
    await expect(hiddenName).toHaveCSS("width", "1px");
  });

  test("@mobile stacks each row, each part under its name, Me in the accent", async ({
    homePage,
  }) => {
    await homePage.goto();

    const agent = homePage.howIUseAI.agentPart(leads[0]);
    const me = homePage.howIUseAI.myPart(leads[0]);
    // Stacked: mine under the agent's.
    const agentBox = (await agent.boundingBox())!;
    const meBox = (await me.boundingBox())!;
    expect(meBox.y).toBeGreaterThan(agentBox.y + agentBox.height - 1);
    // Each part shows its own name above it; the column names are gone.
    const agentName = agent.getByText("The agent", { exact: true });
    const meName = me.getByText("Me", { exact: true });
    await expect(agentName).toBeVisible();
    await expect(meName).toBeVisible();
    await expect(agentName).toHaveCSS("color", INK_MUTED);
    await expect(meName).toHaveCSS("color", OLIVE);
    await expect(meName).toHaveCSS("position", "static");
    await expect(homePage.howIUseAI.columns).toBeHidden();
  });
});
