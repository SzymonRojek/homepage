import type { Locator, Page } from "@playwright/test";
import { BackToTop } from "./BackToTop";
import { Footer } from "./Footer";
import { Head } from "./Head";
import { References } from "./References";
import { TopBar } from "./TopBar";

// /references/: the nine references, a page of their own since 2026-12-13,
// in the same shell as the test strategy's pages — the homepage's header
// and footer round an opening band and the page's body. As with HomePage,
// the object finds things and does things; what a test expects stays in
// the test.
export class ReferencesPage {
  readonly page: Page;
  readonly head: Head;
  readonly body: Locator;
  // The first stop of the keyboard, before the top bar.
  readonly skipLink: Locator;
  readonly topBar: TopBar;
  readonly main: Locator;
  // The page's heading, the h1 in its opening band, and its marked words.
  readonly heading: Locator;
  readonly headingMark: Locator;
  // The opening band, named by the heading it carries: since 2026-12-15 it
  // is a photograph with a veil over it, the heading and one line on it.
  readonly band: Locator;
  readonly lead: Locator;
  // The picture is content, so it is found by its own name.
  readonly photo: Locator;
  // The section itself, the same one the homepage held until 2026-12-13.
  readonly references: References;
  readonly footer: Footer;
  readonly backToTop: BackToTop;

  constructor(page: Page) {
    this.page = page;
    this.head = new Head(page);
    this.body = page.locator("body");
    this.skipLink = page.getByRole("link", { name: "Skip to content" });
    this.topBar = new TopBar(page);
    this.main = page.getByRole("main");
    this.heading = page.getByRole("heading", { level: 1 });
    this.headingMark = this.heading.locator("mark");
    this.band = page.getByRole("region", { name: /colleagues/i });
    this.lead = this.band.getByRole("paragraph");
    this.photo = page.getByRole("img", {
      name: /letter of recommendation/i,
    });
    this.references = new References(page);
    this.footer = new Footer(page);
    this.backToTop = new BackToTop(page);
  }

  async goto(path = "/references/") {
    return this.page.goto(path);
  }

  // A wave edge, by where it sits: the photograph's, at the foot of the
  // opening band, and the footer's, which rises from the page's own colour
  // as on every page. The opening one was the hero's until 2026-12-15, when
  // the band became a photograph and the wave moved inside it.
  wave(place: "photo" | "footer") {
    return this.page.getByTestId(`${place}-wave`);
  }

  // The width the page lays out in: the window less its scrollbar.
  contentWidth() {
    return this.page.evaluate(() => document.documentElement.clientWidth);
  }
}
