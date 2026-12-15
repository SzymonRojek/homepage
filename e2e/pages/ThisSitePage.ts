import type { Locator, Page } from "@playwright/test";
import { Footer } from "./Footer";
import { Head } from "./Head";
import { TopBar } from "./TopBar";

// The test strategy's five pages under /this-site/, each a page of its own
// with the homepage's header and footer. As with HomePage, the object finds
// things and does things; what a test expects stays in the test. The hub at
// /this-site/, which held the site's case study, went on 2026-12-13.
export class ThisSitePage {
  readonly page: Page;
  readonly head: Head;
  readonly topBar: TopBar;
  readonly footer: Footer;
  // The body, which carries the whole page and the app's marks on it.
  readonly body: Locator;
  readonly main: Locator;
  // The page's own heading, the h1 in its opening band, and the band
  // itself: the hero's own style, its faint table grid and its wave. The
  // homepage's band was the same until 2026-12-15, when it became a
  // photograph, so the grid lives on these pages and the references page's
  // opening band alone.
  readonly heading: Locator;
  readonly band: Locator;
  // The small line over the heading, the strategy's name and the page's
  // number, which decodes into place as the page opens (since 2026-12-15).
  readonly eyebrow: Locator;
  // The one sentence under the heading: the band's other paragraph.
  readonly lead: Locator;
  // The five pages beside the text, the open one marked, and the
  // strategy's name over them (plain text since the hub went). Desktops
  // alone since 2026-12-13: up to 991px the list is hidden and the top
  // bar's menu holds the same five links.
  readonly stepNav: Locator;
  readonly steps: Locator;
  readonly stepsTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.head = new Head(page);
    this.topBar = new TopBar(page);
    this.footer = new Footer(page);
    this.body = page.locator("body");
    this.main = page.getByRole("main");
    this.heading = page.getByRole("heading", { level: 1 });
    // The heading's grandparent: the band holds one inner column, and the
    // band itself carries no name of its own.
    this.band = this.heading.locator("..").locator("..");
    // Both ends anchored, so the band's own inner column, whose text
    // starts with this line, is never the match.
    this.eyebrow = this.band.getByText(/^Test strategy · \d\d \/ \d\d$/);
    this.lead = this.band
      .getByRole("paragraph")
      .filter({ hasNotText: /^Test strategy · / });
    this.stepNav = page.getByRole("navigation", {
      name: "Test strategy pages",
    });
    this.steps = this.stepNav.getByRole("listitem").getByRole("link");
    this.stepsTitle = this.stepNav.getByText("How this site is tested");
  }

  // "/this-site/<slug>/", from the site's root.
  async goto(path: string) {
    return this.page.goto(path);
  }

  // A wave edge, by where it sits: the hero's under the opening band, and
  // the footer's own, which rises from the page's own colour (as it does on
  // every page of the site since 2026-12-13).
  wave(place: "hero" | "footer") {
    return this.page.getByTestId(`${place}-wave`);
  }

  // How far down the page is, for the place a reload returns to.
  scrollY() {
    return this.page.evaluate(() => window.scrollY);
  }

  step(name: string) {
    return this.steps.filter({ hasText: name });
  }

  // A part of the page by its heading.
  part(name: string) {
    return this.main.getByRole("heading", { level: 2, name, exact: true });
  }

  // A part's table, which its heading names.
  table(name: string) {
    return this.main.getByRole("table", { name, exact: true });
  }
}
