import type { Locator, Page } from "@playwright/test";

// The hero under the top bar: since 2026-12-15 a photograph of the desk
// fills its band, a veil lies over it and the words stand on it – the
// references page's shape, which the user asked for here as the first thing
// a visitor meets. The cut-out portrait on its plum panel went with the
// change (Portrait/ stays in the repository, unused). A region named by its
// headline, first in main (the top bar is the banner).
export class Hero {
  readonly root: Locator;
  readonly heading: Locator;
  // The words' column, the headline's parent.
  readonly text: Locator;
  // The small line over the headline: the job and the field.
  readonly eyebrow: Locator;
  // Where I am and that I would move: the text's last line.
  readonly location: Locator;
  readonly bio: Locator;
  // The photograph is content, so it is found by its own name; the veil
  // over it is the band's decoration, with no role of its own, and the band
  // is the picture's parent: photo, scrim, band.
  readonly photo: Locator;
  readonly scrim: Locator;
  readonly band: Locator;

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
    this.photo = page.getByRole("img", { name: /at his desk/i });
    this.scrim = this.photo.locator("+ div");
    this.band = this.photo.locator("..");
  }

  // The colour under the photograph, which the band shows while the picture
  // is on its way: the header itself is bare, so its band is the block that
  // carries a colour.
  bandColour() {
    return this.root.evaluate(
      (header) => getComputedStyle(header.firstElementChild!).backgroundColor,
    );
  }

  // How heavy the veil over the photograph is: its own colour, with the
  // weight the width asks for in the alpha.
  veilWeight() {
    return this.scrim.evaluate(
      (veil) => getComputedStyle(veil).backgroundColor,
    );
  }

  // What lies on the flat veil: the fall across the band and the strip
  // through the bar's height, or "none" where the veil is flat.
  veilLayers() {
    return this.scrim.evaluate(
      (veil) => getComputedStyle(veil).backgroundImage,
    );
  }
}
