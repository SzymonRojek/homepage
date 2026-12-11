import type { Locator, Page } from "@playwright/test";

// The round link to the top, fixed on the right, whose ring fills with the
// scroll.
export class BackToTop {
  // By its role, so only while it shows.
  readonly link: Locator;
  // By its label: hidden, the button has no role to find it by, and the ring
  // already follows the page.
  readonly byLabel: Locator;

  constructor(page: Page) {
    this.link = page.getByRole("link", { name: "Back to top", exact: true });
    this.byLabel = page.getByLabel("Back to top", { exact: true });
  }

  // How much of the ring is drawn, from 0 to 100: its length less the offset
  // of the circle that carries one.
  ringFilled() {
    return this.byLabel.evaluate((link) => {
      const drawn = link.querySelectorAll("circle")[1];
      return 100 - parseFloat(getComputedStyle(drawn).strokeDashoffset);
    });
  }
}
