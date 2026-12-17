import type { Locator, Page } from "@playwright/test";

// The bar across the top of the window: the wordmark, the section links
// (behind a menu button up to 991px) and the contact links.
export class TopBar {
  readonly page: Page;
  // My name in the top bar, which goes back to the top.
  readonly wordmark: Locator;
  // The bar is a strip across the window with no role of its own, so it is
  // found from the wordmark in it: the content column around the wordmark,
  // then the strip itself, which carries the hairline along its foot: since
  // 2026-12-16 that is all it draws of itself, in every state.
  readonly strip: Locator;
  readonly menuButton: Locator;
  readonly sections: Locator;
  // The panel the menu rides on, up to 991px. Since 2026-12-17 the <nav>
  // is only the window that clips it - no colour of its own - and the
  // colour, the shadow and the links are on the sheet inside it, which is
  // its one element child, so that the whole block can slide down from
  // under the bar and back under it.
  readonly menuPanel: Locator;
  // "Let’s talk": the bar's button, in the navigation over the section links
  // on a desktop, the menu's last entry below that.
  readonly contactLink: Locator;
  // "Test strategy": the one item in the bar that opens instead of leading
  // somewhere since 2026-12-13, and the panel of the strategy's five pages
  // it opens. The panel's list keeps the name it had when the item did,
  // "This site pages", since the strategy pages' own side nav is "Test
  // strategy pages".
  //
  // Two controls carry those words since 2026-12-17, when the five became
  // a thing to open in the phone menu too: the bar's item, and the menu's
  // own. CSS shows one of them per width and hides the other outright, so
  // a role query, which skips what is hidden from the accessibility tree,
  // always lands on the one the width shows.
  readonly siteToggle: Locator;
  readonly sitePages: Locator;
  // The quiet caption under the label, naming the site the strategy is
  // about: over the links inside the panel on wide screens, and under the
  // label itself in the phone menu. Both are in the page at every width, so
  // each is found inside its own box.
  readonly sitePagesCaption: Locator;
  readonly siteMenuCaption: Locator;

  constructor(page: Page) {
    this.page = page;
    this.wordmark = page.getByRole("link", { name: /^Szymon Rojek/ });
    this.strip = this.wordmark.locator("..").locator("..");
    this.menuButton = page.getByRole("button", { name: "Menu" });
    this.sections = page.getByRole("navigation", { name: "Sections" });
    this.menuPanel = this.sections.locator("> div");
    this.contactLink = this.sections.getByRole("link", {
      name: "Let’s talk",
      exact: true,
    });
    this.siteToggle = page.getByRole("button", { name: "Test strategy" });
    this.sitePages = page.getByRole("list", { name: "This site pages" });
    this.sitePagesCaption = this.sitePages
      .locator("..")
      .getByText("This site", { exact: true });
    // Up to 991px the button is hidden and a plain label stands in its
    // place, so the caption is found from whichever of the two the width
    // shows, then its row.
    this.siteMenuCaption = this.sections
      .getByText("Test strategy", { exact: true })
      .filter({ visible: true })
      .locator("..")
      .getByText("This site", { exact: true });
  }

  // A link in the navigation as it stands, the menu left as it is: hidden
  // while a closed menu holds it.
  link(name: string | RegExp) {
    return this.sections.getByRole("link", { name });
  }

  // Up to tabletVerticalMax (991px) the section links sit behind the menu
  // button; an iPad on its side is wider and has them in the bar. Opens the
  // menu where there is one, then gives the link.
  async sectionLink(name: string | RegExp) {
    if (this.page.viewportSize()!.width <= 991) {
      await this.menuButton.click();
    }
    return this.link(name);
  }

  // Where the strip ends in the window. It stands at the very top of the
  // page since 2026-12-16, so once the page has moved past it this is at
  // the window's top edge or above it, and never below.
  async bottom() {
    const strip = (await this.strip.boundingBox())!;
    return strip.y + strip.height;
  }

  // Where the panel the menu rides on ends, rounded, in the window. Shut,
  // the <nav> is `visibility: hidden`, so it is out of the accessibility
  // tree and getByRole cannot reach it at all - which is the point of it -
  // and the panel is found from the menu button that owns it instead
  // (aria-controls), so one measurement serves both states.
  menuPanelBottom() {
    return this.menuButton.evaluate((button) => {
      const nav = document.getElementById(
        button.getAttribute("aria-controls")!,
      );
      const panel = nav!.firstElementChild!;

      return Math.round(panel.getBoundingClientRect().bottom);
    });
  }

  // The menu button's colours: one of its three lines (each drawn as a span
  // in a span), its text colour and its background.
  menuColours() {
    return this.menuButton.evaluate((button) => {
      const line = button.querySelector("span > span");

      return {
        line: getComputedStyle(line!).backgroundColor,
        text: getComputedStyle(button).color,
        behind: getComputedStyle(button).backgroundColor,
      };
    });
  }
}
