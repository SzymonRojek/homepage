import type { Locator, Page } from "@playwright/test";
import { BackToTop } from "./BackToTop";
import { DeskPhoto } from "./DeskPhoto";
import { Experience } from "./Experience";
import { Footer } from "./Footer";
import { Head } from "./Head";
import { Hero } from "./Hero";
import { HowITest } from "./HowITest";
import { HowIUseAI } from "./HowIUseAI";
import { Skills } from "./Skills";
import { TopBar } from "./TopBar";

// The site is one page, so there is one page object, made of one object per
// part of it, top to bottom. The objects find things and do things; what a
// test expects stays in the test, where a reader looks for it.
export class HomePage {
  readonly page: Page;
  // The document's head: meta tags, links, the JSON-LD, the content policy.
  readonly head: Head;
  // The body, which carries the whole page and the app's marks on it.
  readonly body: Locator;
  // The first stop of the keyboard, before the top bar: it jumps to main.
  readonly skipLink: Locator;
  readonly topBar: TopBar;
  readonly hero: Hero;
  readonly main: Locator;
  readonly howITest: HowITest;
  // The photograph between the two, which belongs to neither.
  readonly deskPhoto: DeskPhoto;
  readonly howIUseAI: HowIUseAI;
  // No projects here: the section moved to the strategy hub on 2026-12-13,
  // so ThisSitePage carries the Projects object now.
  readonly experience: Experience;
  readonly skills: Skills;
  // No references here either: the nine took a page of their own on
  // 2026-12-13, so ReferencesPage carries the References object.
  readonly footer: Footer;
  readonly backToTop: BackToTop;

  constructor(page: Page) {
    this.page = page;
    this.head = new Head(page);
    this.body = page.locator("body");
    this.skipLink = page.getByRole("link", { name: "Skip to content" });
    this.topBar = new TopBar(page);
    this.hero = new Hero(page);
    this.main = page.getByRole("main");
    this.howITest = new HowITest(page);
    this.deskPhoto = new DeskPhoto(page);
    this.howIUseAI = new HowIUseAI(page);
    this.experience = new Experience(page);
    this.skills = new Skills(page);
    this.footer = new Footer(page);
    this.backToTop = new BackToTop(page);
  }

  // A path or a hash, relative to baseURL: "./", "#experience",
  // "#skills".
  async goto(path = "./") {
    return this.page.goto(path);
  }

  // A wave edge between two blocks, by where it sits. A wave has no words
  // and no role, so it is found by its test id. The hero's is the
  // photograph's since 2026-12-15: it lies inside the band, over the foot
  // of the picture, rather than in a strip of the hero's own colour.
  wave(place: "photo" | "ai" | "footer") {
    return this.page.getByTestId(`${place}-wave`);
  }

  // A section by the name its heading gives it.
  section(name: string | RegExp, options: { exact?: boolean } = {}) {
    return this.page.getByRole("region", { name, ...options });
  }

  // The heading that names a section: an h2 clipped to a pixel, which is
  // what a top bar link scrolls to and so what says where a section landed.
  sectionHeading(name: string) {
    return this.section(name).getByRole("heading", { level: 2, name });
  }

  // Jumps to a share of the page's scrollable height, from 0 (the top) to 1
  // (the end), as the End key does: the page's smooth scrolling is for links.
  async jumpTo(share: number) {
    await this.page.evaluate((part) => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.round(room * part), behavior: "instant" });
    }, share);
  }

  // Jumps to an exact distance from the top, in pixels.
  async jumpToY(top: number) {
    await this.page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      top,
    );
  }

  // Scrolls in small steps, as a wheel or a finger does (until 2026-12-16
  // the top bar told a step from a jump, and one big step kept it in
  // sight). Each step is instant,
  // as a wheel's is: the page's smooth scrolling applies only to scrolls from
  // script, and in Safari the steps were still gliding when the test went on.
  async scrollInSteps(distance: number) {
    const steps = Math.ceil(Math.abs(distance) / 100);
    for (let step = 0; step < steps; step++) {
      await this.page.evaluate(
        (dy) => window.scrollBy({ top: dy, behavior: "instant" }),
        distance / steps,
      );
      // eslint-disable-next-line playwright/no-wait-for-timeout -- paces the simulated scroll, so the page sees separate steps as a finger would send them
      await this.page.waitForTimeout(30);
    }
  }

  // How far the window is scrolled, in pixels.
  scrollY() {
    return this.page.evaluate(() => window.scrollY);
  }

  // The width the page lays out in: the window less its scrollbar.
  contentWidth() {
    return this.page.evaluate(() => document.documentElement.clientWidth);
  }

  windowHeight() {
    return this.page.evaluate(() => window.innerHeight);
  }
}
