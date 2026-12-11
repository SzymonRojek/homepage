import type { Locator, Page } from "@playwright/test";

// References: the LinkedIn recommendations, a few at first and the rest
// behind "Show all references".
export class References {
  readonly root: Locator;
  // The section's big line, its title on screen.
  readonly title: Locator;
  // The title's marked words.
  readonly titleMark: Locator;
  // The list that holds the cards.
  readonly list: Locator;
  // The cards a visitor can see: getByRole leaves out the hidden ones.
  readonly quotes: Locator;
  readonly showAll: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "References" });
    this.title = this.root.getByText("Nine colleagues, in their own words", {
      exact: true,
    });
    this.titleMark = this.title.locator("mark");
    this.list = page.getByRole("list", {
      name: "Recommendations from colleagues",
    });
    this.quotes = this.list.getByRole("listitem");
    this.showAll = this.root.getByRole("button", {
      name: /^Show (all|fewer) references$/,
    });
  }

  card(name: string) {
    return this.quotes.filter({ hasText: name });
  }

  // A card's own button: "Read more" on all nine, told apart by the name it
  // points to.
  readMore(name: string) {
    return this.card(name).getByRole("button", { name: "Read more" });
  }

  // The same button once the card is open.
  showLess(name: string) {
    return this.card(name).getByRole("button", { name: "Show less" });
  }

  // The words a card marks in its full text.
  marked(name: string) {
    return this.card(name).locator("mark");
  }
}
