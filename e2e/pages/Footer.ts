import type { Locator, Page } from "@playwright/test";

// The contact address the footer shows and copies.
export const EMAIL = "sz.rojek@proton.me";

// The footer: the heading, the letter with the email address, and the last
// line with the GitHub and LinkedIn icons and the theme switch.
export class Footer {
  readonly root: Locator;
  readonly heading: Locator;
  // The heading's ending, typed as the footer comes into view, and the
  // words kept on one line with it.
  readonly ending: Locator;
  readonly keptTogether: Locator;
  // The letter's note about the team, which the button sits under on a
  // desktop.
  readonly note: Locator;
  // The address as the letter shows it.
  readonly address: Locator;
  readonly copyButton: Locator;
  // The bar that rises into the button after a copy: no words and no role,
  // so it is found by its test id.
  readonly copiedStamp: Locator;
  // What a screen reader hears after a copy.
  readonly status: Locator;
  // The theme switch sits in the footer's last line.
  readonly themeSwitch: Locator;
  // The copyright line, and the round link back to the top at the end of
  // that same line.
  readonly copyright: Locator;
  readonly scrollUp: Locator;
  // The line itself, reached through the copyright it holds, so that a
  // test can measure the row's own edges rather than work out the gutter.
  readonly lastRow: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("contentinfo");
    this.heading = page.getByRole("heading", {
      name: "Let’s ship something that users can trust",
    });
    this.ending = this.heading.getByText("users can trust", { exact: true });
    this.keptTogether = this.heading.getByText("that users can trust", {
      exact: true,
    });
    this.note = this.root.getByText(/^Communication matters most to me/);
    this.address = this.root.getByText(EMAIL);
    this.copyButton = this.root.getByRole("button", {
      name: `Copy my email address, ${EMAIL}`,
    });
    this.copiedStamp = this.copyButton.getByTestId("copied-stamp");
    this.status = this.root.getByRole("status");
    this.themeSwitch = this.root.getByRole("button", { name: "Dark mode" });
    this.copyright = this.root.getByText(/^All Rights ©/);
    this.scrollUp = this.root.getByRole("link", {
      name: "Back to top",
      exact: true,
    });
    this.lastRow = this.copyright.locator("..");
  }

  // "GitHub" or "LinkedIn": an icon link, named for a screen reader with the
  // new tab it opens.
  socialLink(name: "GitHub" | "LinkedIn") {
    return this.root.getByRole("link", {
      name: `${name} (opens in a new tab)`,
      exact: true,
    });
  }
}
