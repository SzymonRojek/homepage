import type { Locator, Page } from "@playwright/test";

// The hero under the top bar: the line over the headline, the headline, the
// photo on its panel. A region named by its headline, first in main (the top
// bar is the banner).
export class Hero {
  readonly root: Locator;
  readonly heading: Locator;
  // The text column, the headline's parent.
  readonly text: Locator;
  // The small line over the headline: the job and the field.
  readonly eyebrow: Locator;
  // Where I am and that I would move: the text's last line.
  readonly location: Locator;
  readonly bio: Locator;
  readonly photo: Locator;
  // The photo's frame, the panel drawn behind the photo (::before); the
  // stage around it, which holds the circles too; and the photo's column,
  // the stage's parent: photo, frame, stage, column.
  readonly photoFrame: Locator;
  readonly photoStage: Locator;
  readonly photoColumn: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", {
      name: /^Szymon Rojek, Test Engineer:/,
    });
    this.heading = page.getByRole("heading", { level: 1 });
    this.text = this.heading.locator("..");
    this.eyebrow = this.root.getByText("Test Engineer · Data QA", {
      exact: true,
    });
    this.location = this.root.getByText(
      "Based in Hove, UK · Open to relocation",
      { exact: true },
    );
    this.bio = this.root.getByText(/^Four years validating financial data/);
    this.photo = page.getByRole("img", { name: "Szymon Rojek" });
    this.photoFrame = this.photo.locator("..");
    this.photoStage = this.photoFrame.locator("..");
    this.photoColumn = this.photo.locator("../../..");
  }

  // The header itself is bare: its band is the block that is coloured.
  bandColour() {
    return this.root.evaluate(
      (header) => getComputedStyle(header.firstElementChild!).backgroundColor,
    );
  }
}
