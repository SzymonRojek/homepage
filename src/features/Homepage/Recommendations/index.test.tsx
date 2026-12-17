import { fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Recommendations } from ".";

vi.mock("../recommendationsData", async (importOriginal) => {
  const { recommendationsButtons, recommendationsSources } =
    await importOriginal<typeof import("../recommendationsData")>();
  const card = (
    name: string,
    source: "linkedin" | "email",
    date: string,
    fullText: string[],
    highlight: string,
  ) => ({
    id: name.toLowerCase().replace(" ", "-"),
    name,
    role: "Engineer",
    company: "Acme",
    relation: "worked with me on the same team",
    date,
    source,
    // The first paragraph, as most real pull-quotes are a sentence of it.
    pullQuote: fullText[0],
    fullText,
    highlight,
  });

  return {
    recommendationsButtons,
    recommendationsSources,
    recommendationsHeading: "Recommendations",
    recommendationsTitle: {
      start: "Four colleagues, ",
      highlight: "in their own words",
    },
    // Ann's and Dan's are featured, Dan's after Bob's in the data, so the
    // featured order is tested too.
    recommendationsFeatured: ["ann-smith", "dan-reed"],
    recommendations: [
      card(
        "Ann Smith",
        "linkedin",
        "May 2025",
        ["Finds the root cause.", "Every time."],
        "root cause",
      ),
      card(
        "Bob Jones",
        "email",
        "Jan 2025",
        ["Clear bug reports.", "A great tester to work with."],
        "Clear bug reports",
      ),
      card(
        "Cara Novak",
        "email",
        "Dec 2024",
        [
          "Writes reports anyone can follow.",
          "You'll be lucky to work with him.",
        ],
        "lucky to work with him",
      ),
      card(
        "Dan Reed",
        "linkedin",
        "Feb 2024",
        ["Easy to work with."],
        "Easy to work with",
      ),
    ],
  };
});

const renderRecommendations = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <Recommendations />
    </ThemeProvider>,
  );

const section = () => screen.getByRole("region", { name: "Recommendations" });

const list = () =>
  screen.getByRole("list", { name: "Recommendations from colleagues" });

// All of them: every card is on screen since 2026-12-13, when the nine took
// a page of their own and the "Show all references" button went.
const cards = () => within(list()).getAllByRole("listitem");

const nameOf = (card: HTMLElement) => card.querySelector("strong")?.textContent;

const cardOf = (name: string) => {
  const card = cards().find((item) => nameOf(item) === name);
  if (!card) throw new Error(`No card for ${name}`);
  return card;
};

// The paragraph shown while a card is closed: the quote's first child.
const pullQuoteOf = (card: HTMLElement) =>
  card.querySelector("blockquote")!.firstElementChild as HTMLElement;

const toggleOf = (name: string) =>
  within(cardOf(name)).getByRole("button", { name: /^(Read more|Show less)$/ });

// jsdom has no scrollIntoView; the tests that watch it set one on the
// prototype, and each test leaves the prototype as it found it, since the
// worker's jsdom is shared between files.
let scrollIntoViewBefore: Element["scrollIntoView"] | undefined;
beforeEach(() => {
  scrollIntoViewBefore = Element.prototype.scrollIntoView;
});
afterEach(() => {
  Element.prototype.scrollIntoView = scrollIntoViewBefore!;
});

describe("Recommendations", () => {
  it("names the section with its heading", () => {
    renderRecommendations();

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Recommendations",
    });
    expect(section()).toBe(heading.closest("section"));
    // Its name alone: the "06 / …" in front went on 2026-11-29.
    expect(heading).not.toHaveAttribute("data-number");
    // "Peer-reviewed by others" was removed on purpose.
    expect(screen.queryByText(/Peer-reviewed/)).toBeNull();
  });

  // On its own page the heading above it is the page's h1, so the section
  // opens on the cards themselves, all of them.
  it("opens on the cards, with no title of its own and nothing to reveal", () => {
    renderRecommendations();

    const heading = section().querySelector("h2")!;
    expect(heading.nextElementSibling).toBe(list());
    expect(list().nextElementSibling).toBeNull();
    // The big line and the "Show all references" button both went with the
    // move to /references/ on 2026-12-13.
    expect(within(section()).queryByText(/in their own words/)).toBeNull();
    expect(screen.queryByRole("button", { name: /references$/ })).toBeNull();
    // The three that lead first, in the data's order, then the rest.
    expect(cards().map(nameOf)).toEqual([
      "Ann Smith",
      "Dan Reed",
      "Bob Jones",
      "Cara Novak",
    ]);
  });

  it("keeps every full text in the page, for tools that read the HTML", () => {
    renderRecommendations();

    // Hidden with CSS, never the hidden attribute, which some of them skip.
    const bob = cardOf("Bob Jones");
    expect(bob).not.toHaveAttribute("hidden");
    expect(bob).toHaveTextContent("A great tester to work with.");
    expect(
      within(bob).getByText("A great tester to work with."),
    ).not.toBeVisible();
  });

  it("shows each card as its byline, then its pull-quote", () => {
    renderRecommendations();

    const ann = cardOf("Ann Smith");
    // Who with the month, the job, where it came from, then the words.
    expect(ann).toHaveTextContent(
      /^Ann SmithMay ’25Engineer at AcmeFinds the root cause\./,
    );
    expect(pullQuoteOf(ann)).toBeVisible();
    // The full text waits behind its button, marked words and all.
    expect(within(ann).getByText("Every time.")).not.toBeVisible();
    expect(ann.querySelector("mark")).not.toBeVisible();
  });

  it("opens and closes one card's full text from its own button", () => {
    renderRecommendations();

    const ann = cardOf("Ann Smith");
    const toggle = toggleOf("Ann Smith");
    // The button names the text it opens, and whose words they are.
    const fullText = document.getElementById(
      toggle.getAttribute("aria-controls")!,
    )!;
    expect(ann).toContainElement(fullText);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAccessibleDescription("Ann Smith");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Show less");
    expect(ann).toHaveAttribute("data-open");
    expect(fullText).toBeVisible();
    // The paragraphs as written, the key words marked, and the pull-quote
    // gone, so its words don't show twice.
    expect(
      [...fullText.querySelectorAll("p")].map((p) => p.textContent),
    ).toEqual(["Finds the root cause.", "Every time."]);
    expect(fullText.querySelector("mark")).toHaveTextContent(/^root cause$/);
    expect(pullQuoteOf(ann)).not.toBeVisible();
    // The others stay as they were.
    expect(toggleOf("Bob Jones")).toHaveAttribute("aria-expanded", "false");
    expect(cardOf("Bob Jones")).not.toHaveAttribute("data-open");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAccessibleName("Read more");
    expect(ann).not.toHaveAttribute("data-open");
    expect(fullText).not.toBeVisible();
    expect(pullQuoteOf(ann)).toBeVisible();
  });

  // The user, 2026-12-13: the whole card opens, not its button alone.
  it("opens and closes a card from a click anywhere on it", () => {
    renderRecommendations();

    const ann = cardOf("Ann Smith");
    fireEvent.click(pullQuoteOf(ann));

    expect(toggleOf("Ann Smith")).toHaveAttribute("aria-expanded", "true");
    expect(ann).toHaveAttribute("data-open");
    expect(within(ann).getByText("Every time.")).toBeVisible();
    // Its neighbour is untouched: a card opens itself alone.
    expect(cardOf("Bob Jones")).not.toHaveAttribute("data-open");

    fireEvent.click(ann.querySelector("figcaption")!);

    expect(toggleOf("Ann Smith")).toHaveAttribute("aria-expanded", "false");
    expect(ann).not.toHaveAttribute("data-open");
  });

  // A click on the button reaches the card too, and both toggling would
  // leave the card as it was.
  it("leaves a click on the button to the button, so it opens once", () => {
    renderRecommendations();

    fireEvent.click(toggleOf("Ann Smith"));

    expect(toggleOf("Ann Smith")).toHaveAttribute("aria-expanded", "true");
    expect(cardOf("Ann Smith")).toHaveAttribute("data-open");
  });

  it("leaves a card closed when the click ends a text selection", () => {
    const selection = vi.spyOn(window, "getSelection").mockReturnValue({
      toString: () => "Finds the root cause.",
    } as Selection);
    renderRecommendations();

    fireEvent.click(pullQuoteOf(cardOf("Ann Smith")));

    expect(toggleOf("Ann Smith")).toHaveAttribute("aria-expanded", "false");
    expect(cardOf("Ann Smith")).not.toHaveAttribute("data-open");
    selection.mockRestore();
  });

  // One at a time, as How I test's stages are: a second row standing open
  // elsewhere in the grid would leave the rows between them part empty,
  // which is the one thing this layout may never do (layout.ts).
  it("opens one card at a time, closing the one that was open", () => {
    renderRecommendations();

    fireEvent.click(toggleOf("Ann Smith"));
    fireEvent.click(toggleOf("Bob Jones"));

    expect(cardOf("Bob Jones")).toHaveAttribute("data-open");
    expect(toggleOf("Bob Jones")).toHaveAttribute("aria-expanded", "true");
    expect(cardOf("Ann Smith")).not.toHaveAttribute("data-open");
    expect(toggleOf("Ann Smith")).toHaveAttribute("aria-expanded", "false");
    expect(pullQuoteOf(cardOf("Ann Smith"))).toBeVisible();
  });

  // The card that opens may step to the head of its row and its text is
  // longer than the pull-quote it replaces, so it is put where it can be
  // read at once (the user, 2026-12-16); a card closing still brings its own
  // button back, so the visitor is not left below the page he was reading.
  it("puts the card that opens where it can be read, and the button back as it closes", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderRecommendations();

    const toggle = toggleOf("Ann Smith");
    fireEvent.click(toggle);

    // The card itself, not its button: the whole text is what has to be in
    // the window.
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(cardOf("Ann Smith"));
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      block: "nearest",
      behavior: "instant",
    });

    fireEvent.click(toggle);

    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(scrollIntoView.mock.contexts[1]).toBe(toggle);
  });

  // The card being read wins over the card being folded away: the list's
  // own effect runs after every card's.
  it("ends on the card that opens when another closes for it", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderRecommendations();

    fireEvent.click(toggleOf("Ann Smith"));
    fireEvent.click(toggleOf("Bob Jones"));

    expect(scrollIntoView.mock.contexts.at(-1)).toBe(cardOf("Bob Jones"));
  });

  // The user, 2026-12-16: a click off the cards folds the open one back, so
  // the grid returns to the nine it started as.
  it("folds the open card back on a click off the cards", () => {
    renderRecommendations();

    fireEvent.click(toggleOf("Ann Smith"));
    fireEvent.click(document.body);

    expect(cardOf("Ann Smith")).not.toHaveAttribute("data-open");
    expect(toggleOf("Ann Smith")).toHaveAttribute("aria-expanded", "false");
    expect(pullQuoteOf(cardOf("Ann Smith"))).toBeVisible();
  });

  // A click inside the list is the cards' own: on another card it moves
  // there, on the open card its own handler closes it. The listener must
  // not close it a second time from underneath them.
  it("leaves a click inside the list to the cards", () => {
    renderRecommendations();

    fireEvent.click(toggleOf("Ann Smith"));
    fireEvent.click(pullQuoteOf(cardOf("Bob Jones")));

    expect(cardOf("Bob Jones")).toHaveAttribute("data-open");
    expect(cardOf("Ann Smith")).not.toHaveAttribute("data-open");
  });

  // Someone copying a sentence ends his drag with a click, on the page as
  // on a card: it is not a press, and the card stays open to be read.
  it("keeps the card open when a click off it ends a text selection", () => {
    renderRecommendations();
    fireEvent.click(toggleOf("Ann Smith"));
    const selection = vi
      .spyOn(window, "getSelection")
      .mockReturnValue({ toString: () => "Every time." } as Selection);

    fireEvent.click(document.body);

    expect(cardOf("Ann Smith")).toHaveAttribute("data-open");
    selection.mockRestore();
  });

  // Closed from off the cards, the page stays where the visitor clicked:
  // bringing the button back into sight would haul him away from it.
  it("does not pull the page back to a card closed from outside", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderRecommendations();

    fireEvent.click(toggleOf("Ann Smith"));
    scrollIntoView.mockClear();
    fireEvent.click(document.body);

    expect(cardOf("Ann Smith")).not.toHaveAttribute("data-open");
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  // The listener lives only while a card is open, so the page carries none
  // it has no use for.
  it("listens off the cards only while one is open", () => {
    const added = vi.spyOn(document, "addEventListener");
    const removed = vi.spyOn(document, "removeEventListener");
    renderRecommendations();

    expect(added).not.toHaveBeenCalledWith("click", expect.any(Function));

    fireEvent.click(toggleOf("Ann Smith"));
    expect(added).toHaveBeenCalledWith("click", expect.any(Function));

    fireEvent.click(toggleOf("Ann Smith"));
    expect(removed).toHaveBeenCalledWith("click", expect.any(Function));
    added.mockRestore();
    removed.mockRestore();
  });

  it("says where each one came from, in words beside its button, for everyone", () => {
    renderRecommendations();

    // Text, not an icon: screen readers and search engines read it too.
    const sourceOf = (element: Element) =>
      element.querySelector("[data-source]");
    expect(sourceOf(cardOf("Ann Smith"))).toHaveTextContent(
      /^Posted on LinkedIn$/,
    );
    expect(sourceOf(cardOf("Bob Jones"))).toHaveTextContent(/^Sent by email$/);
    expect(sourceOf(cardOf("Cara Novak"))).toHaveTextContent(/^Sent by email$/);
    // At the card's foot, right after its button, outside the byline.
    const ann = cardOf("Ann Smith");
    expect(within(ann).getByRole("button").nextElementSibling).toBe(
      sourceOf(ann),
    );
    expect(ann.querySelector("figcaption [data-source]")).toBeNull();
    for (const item of cards()) {
      // Not hidden, not a link: the originals aren't linked.
      expect(sourceOf(item)).not.toHaveAttribute("aria-hidden");
      expect(within(item).queryByRole("link", { hidden: true })).toBeNull();
      // No icon left behind, and no stray "@" in the text: the email icon
      // drew its at-sign as a character, which turned up in the page's
      // text after the date.
      expect(item.querySelector("svg[data-source]")).toBeNull();
      expect(item.textContent).not.toContain("@");
    }
  });

  it("gives every id in the section once", () => {
    renderRecommendations();

    const ids = [...section().querySelectorAll("[id]")].map(({ id }) => id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("dates each recommendation short, with a machine-readable month", () => {
    renderRecommendations();

    expect(cardOf("Ann Smith").querySelector("time")).toHaveAttribute(
      "datetime",
      "2025-05",
    );
    expect(cardOf("Bob Jones").querySelector("time")).toHaveTextContent(
      /^Jan ’25$/,
    );
  });
});
