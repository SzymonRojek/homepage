import type { Locator, Page } from "@playwright/test";

// How I test: the story, then the four pipeline stages as an accordion.
export class HowITest {
  readonly root: Locator;
  // The story that opens the section, and its title.
  readonly story: Locator;
  readonly storyTitle: Locator;
  // The four stages' buttons, 00 to 03.
  readonly stages: Locator;
  // The points of the track beside the stages, a point per stage. Beside
  // the column alone since 2026-12-07, so only the visible points count.
  readonly points: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "How I test" });
    this.story = this.root.getByRole("article", {
      name: "Beyond the obvious bugs",
    });
    this.storyTitle = page.getByRole("heading", {
      name: "Beyond the obvious bugs",
    });
    this.stages = this.root.getByRole("button");
    this.points = this.root
      .getByTestId("stage-point")
      .filter({ visible: true });
  }

  // A stage's button is named by its phase, title and motto; found by its
  // title.
  stage(title: string) {
    return this.root.getByRole("button", { name: title });
  }

  // The card round a stage's button: the stage itself, which its details
  // open inside in a column.
  stageCard(title: string) {
    return this.stage(title).locator("../..");
  }

  // A stage's details, named by its title.
  details(title: string) {
    return this.root.getByRole("region", { name: title, exact: true });
  }

  // Each visible point's data-lit, in order.
  pointsLit() {
    return this.points.evaluateAll((found) =>
      found.map((point) => point.getAttribute("data-lit")),
    );
  }

  // Scrolls so the first stage's top stands this far down the window.
  async firstStageAt(fromTop: number) {
    await this.stage("Static SQL audit").evaluate((button, offset) => {
      window.scrollTo({
        top: button.getBoundingClientRect().top + window.scrollY - offset,
        behavior: "instant",
      });
    }, fromTop);
  }
}
