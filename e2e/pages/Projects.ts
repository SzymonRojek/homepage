import type { Locator, Page } from "@playwright/test";

// The one project's full title, which its case study carries, and the card's
// own heading. Talent Outreach, the featured card beside it, left the page
// on 2026-12-11.
export const HOMEPAGE = "This website: a live site with its own test framework";
export const HOMEPAGE_CARD = "Nothing ships unless every gate passes.";

// The Projects section, named "This site" while it holds this site alone:
// the case-study card, the case study it opens, and the other projects.
export class Projects {
  readonly page: Page;
  readonly root: Locator;
  // The section's big line, its first line on screen.
  readonly title: Locator;
  // Experience and story cards are articles too, so case studies are looked
  // for inside the Projects section only.
  readonly caseStudies: Locator;
  readonly cards: Locator;
  // The site's card.
  readonly siteCard: Locator;
  // One "Case study" button per card, and the one whose case study is open.
  readonly caseStudyButtons: Locator;
  readonly openCaseStudyButton: Locator;
  // The site card's CI gates, and the wrapper round them that carries the
  // run's state.
  readonly gates: Locator;
  readonly gatesRun: Locator;
  // Gone from the page, and looked for page-wide so they stay gone: the
  // view switch, the test projects, the other projects, and the states the
  // section had while it fetched from GitHub.
  readonly viewSwitch: Locator;
  readonly testProjects: Locator;
  readonly otherProjects: Locator;
  readonly loadingState: Locator;
  readonly errorState: Locator;

  constructor(page: Page) {
    this.page = page;
    // The id is still "projects", so #projects links land here.
    this.root = page.getByRole("region", { name: "This site", exact: true });
    this.title = page.getByText("Built in my own time", { exact: true });
    this.caseStudies = this.root.getByRole("article");
    this.cards = page.getByRole("list", { name: "Case studies" });
    this.siteCard = this.card(HOMEPAGE);
    this.caseStudyButtons = this.cards.getByRole("button", {
      name: "Case study",
    });
    this.openCaseStudyButton = page.getByRole("button", {
      name: "Case study",
      expanded: true,
    });
    this.gates = page.getByRole("list", { name: /CI gates, all passing$/ });
    this.gatesRun = this.gates.locator("..");
    this.viewSwitch = page.getByRole("group", { name: "View projects as" });
    this.testProjects = page.getByRole("list", { name: "Test projects" });
    this.otherProjects = page.getByRole("region", { name: "Other projects" });
    this.loadingState = page.getByText(/projects are loading/i);
    this.errorState = page.getByText(/something went wrong/i);
  }

  // A project's card, by the project's full title: found by its "Case
  // study" button, which names the project from the title before its colon
  // ("Case study: This website"), as a screen reader hears it. The card's
  // heading can differ from the title, so it is not used.
  card(name: string) {
    return this.cards.getByRole("listitem").filter({
      has: this.page.getByRole("button", {
        name: `Case study: ${name.split(":")[0]}`,
        exact: true,
      }),
    });
  }

  // A case study, by the project's full title.
  caseStudy(name: string) {
    return this.page.getByRole("article", { name });
  }

  // The element a case study's side is scrolled to, by its id: the link's
  // hash, as "case-study-homepage-developer".
  side(id: string) {
    return this.page.locator(`#${id}`);
  }

  // Opens a case study from its card, as a visitor would.
  async openCaseStudy(name: string) {
    await this.card(name).getByRole("button", { name: "Case study" }).click();
    return this.caseStudy(name);
  }
}
