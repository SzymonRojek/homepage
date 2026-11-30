import { fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Recommendations } from ".";

vi.mock("../recommendationsData", async (importOriginal) => {
  const { recommendationsButtons } =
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
    recommendationsHeading: "Recommendations",
    // Cara's is the lead, and an email one, so its mark is drawn twice:
    // in the lead and in her card, which is one of the rest. Ann's and
    // Dan's are featured, Dan's after Bob's in the data, so the featured
    // order is tested too.
    // Her closing line, the typewriter apostrophe as LinkedIn keeps it:
    // the lead sets it curly. Her card pulls her first line instead.
    recommendationsLead: {
      id: "cara-novak",
      quote: "You'll be lucky to work with him.",
    },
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

// The lead: the section's one figure outside the list.
const lead = () =>
  [...section().querySelectorAll("figure")].find(
    (figure) => !list().contains(figure),
  )!;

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

  it("opens on the lead quote, then the featured cards, then the button, with no big line", () => {
    renderRecommendations();

    // The off-screen heading, the lead, the list, then the button.
    const heading = section().querySelector("h2")!;
    expect(heading.nextElementSibling).toBe(lead());
    expect(lead().nextElementSibling).toBe(list());
    expect(list().nextElementSibling).toContainElement(showAll());
    expect(within(section()).queryByText(/In the words of/)).toBeNull();
    // The featured ones, in the data's order; none of the rest.
    expect(cards().map(nameOf)).toEqual(["Ann Smith", "Dan Reed"]);
  });

  it("draws the lead as a quotation, signed under the words, with no button of its own", () => {
    renderRecommendations();

    const quote = lead().querySelector("blockquote")!;
    const caption = lead().querySelector("figcaption")!;
    // Between real quotation marks, with no word in colour.
    expect(quote).toHaveTextContent(/^“You’ll be lucky to work with him\.”$/);
    expect(quote.querySelector("mark")).toBeNull();
    expect(lead()).toBeVisible();
    // The words first, then the name, as a quotation is signed; the
    // caption is the figure's last child.
    expect(quote.compareDocumentPosition(caption)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(lead().lastElementChild).toBe(caption);
    expect(caption).toHaveTextContent(/^Cara NovakEngineer at Acme · Dec ’24/);
    // Its quotation marks are typography: the blockquote says it already.
    expect(within(lead()).getByText("“")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(within(lead()).getByText("”")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(within(lead()).queryByRole("button")).toBeNull();
  });

  it("keeps every card and its full text in the page, for tools that read the HTML", () => {
    renderRecommendations();

    expect(allCards()).toHaveLength(4);
    expect(cardOf("Bob Jones")).not.toHaveAttribute("hidden");
    expect(cardOf("Bob Jones")).toHaveTextContent(
      "A great tester to work with.",
    );
  });

  it("shows the rest, the lead's card among them, and fewer again, from the button under the cards", () => {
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
    // Her card pulls another line of hers, so the lead's words never show
    // twice, and keeps her whole text, the lead's line as written, behind
    // its own button.
    expect(pullQuoteOf(cardOf("Cara Novak"))).toHaveTextContent(
      /^Writes reports anyone can follow\.$/,
    );
    expect(cardOf("Cara Novak")).toHaveTextContent(
      "You'll be lucky to work with him.",
    );
    expect(
      within(cardOf("Cara Novak")).getByRole("button", {
        name: "Read what Cara wrote",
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
    // Who, the job and month, then the words.
    expect(ann).toHaveTextContent(
      /^Ann SmithEngineer at AcmeMay ’25Finds the root cause\./,
    );
    expect(pullQuoteOf(ann)).toBeVisible();
    // The full text waits behind its button, marked words and all.
    expect(within(ann).getByText("Every time.")).not.toBeVisible();
    expect(ann.querySelector("mark")).not.toBeVisible();
  });

  it("opens and closes one card's full text from a button named after its writer", () => {
    renderRecommendations();
    fireEvent.click(showAll());

    const ann = cardOf("Ann Smith");
    const toggle = within(ann).getByRole("button", {
      name: "Read what Ann wrote",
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
        name: "Read what Bob wrote",
      }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(cardOf("Bob Jones")).not.toHaveAttribute("data-open");

    fireEvent.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAccessibleName("Read what Ann wrote");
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

  it("marks where the words came from, quietly, in every byline", () => {
    renderRecommendations();

    // A decorative mark per card, after the date, not a link: the
    // originals aren't linked.
    for (const item of allCards()) {
      const marks = item.querySelectorAll("figcaption svg[data-source]");
      expect(marks).toHaveLength(1);
      expect(marks[0]).toHaveAttribute("aria-hidden", "true");
      expect(within(item).queryByRole("link", { hidden: true })).toBeNull();
    }
    // The at-sign stands for the ones that arrived by email, so no card
    // claims LinkedIn for words that never appeared there.
    const sourceOf = (element: Element) =>
      element.querySelector("svg[data-source]")!.getAttribute("data-source");
    expect(sourceOf(cardOf("Ann Smith"))).toBe("linkedin");
    expect(sourceOf(cardOf("Bob Jones"))).toBe("email");
    expect(sourceOf(cardOf("Cara Novak"))).toBe("email");
    expect(sourceOf(lead())).toBe("email");
  });

  it("cuts each at-sign with a mask of its own, the lead's too", () => {
    renderRecommendations();

    // Three at-signs (Bob's card, Cara's card and Cara's lead) draw the
    // same tile, so each needs its own mask id: sharing one would leave a
    // duplicate id in the page and cut a tile with another's mask.
    const masks = [cardOf("Bob Jones"), cardOf("Cara Novak"), lead()].map(
      (element) => {
        const id = element.querySelector("mask")!.id;
        expect(id).toBeTruthy();
        expect(element.querySelector("rect[mask]")).toHaveAttribute(
          "mask",
          `url(#${id})`,
        );
        return id;
      },
    );
    expect(new Set(masks).size).toBe(3);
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
    expect(lead().querySelector("time")).toHaveAttribute("datetime", "2024-12");
  });
});
