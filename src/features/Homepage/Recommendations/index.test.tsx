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

// The cards a visitor can see and a screen reader can reach.
const cards = () => within(list()).getAllByRole("listitem");

// Every card in the page, hidden ones included, as the build's HTML holds
// them for tools that don't run the styles.
const allCards = () =>
  within(list()).getAllByRole("listitem", { hidden: true });

const nameOf = (card: HTMLElement) => card.querySelector("strong")?.textContent;

const cardOf = (name: string) => {
  const card = allCards().find((item) => nameOf(item) === name);
  if (!card) throw new Error(`No card for ${name}`);
  return card;
};

// The paragraph shown while a card is closed: the quote's first child.
const pullQuoteOf = (card: HTMLElement) =>
  card.querySelector("blockquote")!.firstElementChild as HTMLElement;

const showAll = () =>
  screen.getByRole("button", { name: /^Show (all|fewer) references$/ });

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

  it("opens on its title, then the featured cards, then the button", () => {
    renderRecommendations();

    // The off-screen heading, the big line, the list, then the button.
    const heading = section().querySelector("h2")!;
    const title = heading.nextElementSibling!;
    expect(title).toHaveTextContent(/^Four colleagues, in their own words$/);
    expect(title.querySelector("mark")).toHaveTextContent(
      /^in their own words$/,
    );
    expect(title.nextElementSibling).toBe(list());
    expect(list().nextElementSibling).toContainElement(showAll());
    // No quotation stands above the cards any more.
    expect(within(section()).queryByText("“")).toBeNull();
    // The featured ones, in the data's order; none of the rest.
    expect(cards().map(nameOf)).toEqual(["Ann Smith", "Dan Reed"]);
  });

  it("keeps every card and its full text in the page, for tools that read the HTML", () => {
    renderRecommendations();

    expect(allCards()).toHaveLength(4);
    expect(cardOf("Bob Jones")).not.toHaveAttribute("hidden");
    expect(cardOf("Bob Jones")).toHaveTextContent(
      "A great tester to work with.",
    );
  });

  it("shows the rest, and fewer again, from the button under the cards", () => {
    renderRecommendations();

    const button = showAll();
    expect(button).toHaveAccessibleName("Show all references");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", list().id);
    expect(cardOf("Bob Jones")).not.toBeVisible();

    fireEvent.click(button);

    expect(button).toHaveAccessibleName("Show fewer references");
    expect(button).toHaveAttribute("aria-expanded", "true");
    // The featured first, then the rest, each part newest first.
    expect(cards().map(nameOf)).toEqual([
      "Ann Smith",
      "Dan Reed",
      "Bob Jones",
      "Cara Novak",
    ]);
    // Each revealed card: its pull-quote, and its whole text behind its
    // own button.
    expect(pullQuoteOf(cardOf("Cara Novak"))).toHaveTextContent(
      /^Writes reports anyone can follow\.$/,
    );
    expect(cardOf("Cara Novak")).toHaveTextContent(
      "You'll be lucky to work with him.",
    );
    expect(
      within(cardOf("Cara Novak")).getByRole("button", {
        name: "Read more",
      }),
    ).toBeVisible();
    // Focus goes to the first card it revealed, so the keyboard doesn't
    // skip past them into the footer.
    expect(cardOf("Bob Jones")).toHaveFocus();

    fireEvent.click(button);

    expect(button).toHaveAccessibleName("Show all references");
    expect(cards().map(nameOf)).toEqual(["Ann Smith", "Dan Reed"]);
  });

  it("moves focus only when revealing, and brings the button back into sight when hiding", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderRecommendations();

    // Only the card that takes focus can, and only from script.
    expect(cardOf("Bob Jones")).toHaveAttribute("tabindex", "-1");
    expect(cardOf("Ann Smith")).not.toHaveAttribute("tabindex");
    expect(cardOf("Cara Novak")).not.toHaveAttribute("tabindex");
    // Nothing takes focus or scrolls on load.
    expect(document.body).toHaveFocus();

    fireEvent.click(showAll());
    expect(cardOf("Bob Jones")).toHaveFocus();
    expect(scrollIntoView).not.toHaveBeenCalled();

    // Closing moves no focus (fireEvent leaves it where it was) and brings
    // the button back into sight.
    fireEvent.click(showAll());
    expect(cardOf("Bob Jones")).toHaveFocus();
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(showAll());
  });

  it("shows each card as its byline, then its pull-quote", () => {
    renderRecommendations();
    fireEvent.click(showAll());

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
    fireEvent.click(showAll());

    const ann = cardOf("Ann Smith");
    const toggle = within(ann).getByRole("button", {
      name: "Read more",
    });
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
    expect(
      within(cardOf("Bob Jones")).getByRole("button", {
        name: "Read more",
      }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(cardOf("Bob Jones")).not.toHaveAttribute("data-open");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAccessibleName("Read more");
    expect(ann).not.toHaveAttribute("data-open");
    expect(fullText).not.toBeVisible();
    expect(pullQuoteOf(ann)).toBeVisible();
  });

  it("brings a card's button back into sight as its text closes", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderRecommendations();
    fireEvent.click(showAll());

    const toggle = within(cardOf("Ann Smith")).getByRole("button");
    fireEvent.click(toggle);
    // Opening moves nothing above the button.
    expect(scrollIntoView).not.toHaveBeenCalled();

    fireEvent.click(toggle);
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(toggle);
    expect(scrollIntoView).toHaveBeenCalledWith({
      block: "nearest",
      behavior: "instant",
    });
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
    // At the card's foot, right after its button, outside the byline. Ann's
    // card, which is on screen from the start (Bob's is folded away).
    const ann = cardOf("Ann Smith");
    expect(within(ann).getByRole("button").nextElementSibling).toBe(
      sourceOf(ann),
    );
    expect(ann.querySelector("figcaption [data-source]")).toBeNull();
    for (const item of allCards()) {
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
