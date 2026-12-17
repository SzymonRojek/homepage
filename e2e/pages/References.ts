import type { Locator, Page } from "@playwright/test";

// The references: all nine of them, each with one or two of the writer's
// sentences and a button for the whole text. Its own page since
// 2026-12-13 (ReferencesPage), where the page's h1 carries the big line
// that used to open the section; until then it was the homepage's last
// section, with three cards and the other six behind "Show all
// references".
export class References {
  readonly root: Locator;
  // The list that holds the cards.
  readonly list: Locator;
  // The nine cards.
  readonly quotes: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "References" });
    this.list = page.getByRole("list", {
      name: "Recommendations from colleagues",
    });
    this.quotes = this.list.getByRole("listitem");
  }

  card(name: string) {
    return this.quotes.filter({ hasText: name });
  }

  // A card's words: the byline and the quote as one block, which is what
  // grows a little under the pointer.
  words(name: string) {
    return this.card(name).getByRole("figure");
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

  // Who wrote it, the byline's own line: the name itself, which the card is
  // told apart by. It is sized to the screen since 2026-12-16.
  writer(name: string) {
    return this.card(name).getByText(name, { exact: true });
  }

  // The sentence or two a closed card shows. Its words are a sentence of the
  // full text as well, so it cannot be found by them: it is the one
  // paragraph of the card's quote that is in the page while the card is
  // closed, the full text's own being display: none until it opens.
  pullQuote(name: string) {
    return this.card(name).getByRole("blockquote").getByRole("paragraph");
  }

  // The words a card marks in its full text.
  marked(name: string) {
    return this.card(name).locator("mark");
  }
}
