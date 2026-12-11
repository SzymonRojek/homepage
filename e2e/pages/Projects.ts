import type { Locator, Page } from "@playwright/test";

// The two projects' full titles, which their case studies carry.
export const TALENT = "Talent Outreach: job offers to the right candidates";
export const HOMEPAGE = "This website: built and tested like a real product";
// Each card's own heading; its case study keeps the project's full title.
// Talent Outreach's is its name alone since 2026-12-08: the sentence under
// it says what it does.
export const TALENT_CARD = "Talent Outreach";
export const HOMEPAGE_CARD = "Nothing ships unless every gate passes.";
export const cardHeading = (name: string) =>
  name === HOMEPAGE ? HOMEPAGE_CARD : name === TALENT ? TALENT_CARD : name;

// The Projects section: the case-study cards, the case study a card opens,
// and the other projects.
export class Projects {
  readonly page: Page;
  readonly root: Locator;
  // The section's big line, its first line on screen.
  readonly title: Locator;
  // Experience and story cards are articles too, so case studies are looked
  // for inside the Projects section only.
  readonly caseStudies: Locator;
  readonly cards: Locator;
  // The cards with a heading of their own, and the two of them.
  readonly headedCards: Locator;
  readonly featuredCard: Locator;
  readonly siteCard: Locator;
  // One "Case study" button per card, and the one whose case study is open.
  readonly caseStudyButtons: Locator;
  readonly openCaseStudyButton: Locator;
  // The running app on the featured card: the desktop and the phone.
  readonly desktopScreen: Locator;
  readonly phoneScreen: Locator;
  // The featured card's numbers, and the figures that count up in them.
  readonly numbers: Locator;
  readonly figures: Locator;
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
    this.root = page.getByRole("region", { name: "Projects" });
    this.title = page.getByText("Built in my own time", { exact: true });
    this.caseStudies = this.root.getByRole("article");
    this.cards = page.getByRole("list", { name: "Case studies" });
    this.headedCards = this.cards
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { level: 3 }) });
    this.featuredCard = this.headedCards.filter({
      hasText: "Talent Outreach",
    });
    this.siteCard = this.headedCards.filter({ hasText: HOMEPAGE_CARD });
    this.caseStudyButtons = this.cards.getByRole("button", {
      name: "Case study",
    });
    this.openCaseStudyButton = page.getByRole("button", {
      name: "Case study",
      expanded: true,
    });
    this.desktopScreen = this.cards.getByRole("img", {
      name: /^Talent Outreach's dashboard on a desktop: /,
    });
    this.phoneScreen = this.cards.getByRole("img", {
      name: "Talent Outreach's dashboard on a phone",
    });
    this.numbers = page.getByRole("list", { name: /in numbers$/ });
    this.figures = this.numbers.locator("strong");
    this.gates = page.getByRole("list", { name: /CI gates, all passing$/ });
    this.gatesRun = this.gates.locator("..");
    this.viewSwitch = page.getByRole("group", { name: "View projects as" });
    this.testProjects = page.getByRole("list", { name: "Test projects" });
    this.otherProjects = page.getByRole("region", { name: "Other projects" });
    this.loadingState = page.getByText(/projects are loading/i);
    this.errorState = page.getByText(/something went wrong/i);
  }

  // A project's card, found by the heading it shows.
  card(name: string) {
    return this.cards.getByRole("listitem").filter({
      has: this.page.getByRole("heading", {
        name: cardHeading(name),
        exact: true,
      }),
    });
  }

  // A case study, by the project's full title.
  caseStudy(name: string) {
    return this.page.getByRole("article", { name });
  }

  // The element a case study's side is scrolled to, by its id: the link's
  // hash, as "case-study-talent-outreach-developer".
  side(id: string) {
    return this.page.locator(`#${id}`);
  }

  // Opens a case study from its card, as a visitor would.
  async openCaseStudy(name: string) {
    await this.card(name).getByRole("button", { name: "Case study" }).click();
    return this.caseStudy(name);
  }
}
