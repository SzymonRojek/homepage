import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { afterAll, describe, expect, it, vi } from "vitest";
import { themeLight } from "../../core/App/theme";
import { ThisSite } from ".";

// The homepage's header, footer and back-to-top button have tests of their
// own; here they only need to be there.
vi.mock("../Homepage/TopBar", () => ({
  TopBar: ({ onHomepage }: { onHomepage: boolean }) => (
    <header>{`top bar, on the homepage: ${onHomepage}`}</header>
  ),
}));
vi.mock("../Homepage/Footer", () => ({
  Footer: () => <footer>the footer</footer>,
}));
vi.mock("../Homepage/BackToTop", () => ({ BackToTop: () => null }));

// One jsdom and one module cache a worker (isolate: false): drop the mocks
// before the next file.
afterAll(() => {
  vi.resetModules();
});

const renderPage = (index: number) =>
  render(
    <ThemeProvider theme={themeLight}>
      <ThisSite index={index} />
    </ThemeProvider>,
  );

describe("ThisSite", () => {
  it("opens a page on its heading, number and intro, under the header", () => {
    renderPage(1);

    expect(
      screen.getByRole("heading", { level: 1, name: "Test levels" }),
    ).toBeInTheDocument();
    // Since 2026-12-15 the small line decodes into place as the page opens,
    // as the hero's does: the words themselves are in the page from the
    // start and the glyphs are only drawn over them.
    const line = screen.getByText("Test strategy · 02 / 05");
    expect(line.tagName).toBe("P");
    expect(line).not.toHaveAttribute("data-shown");
    expect(
      screen.getByText("top bar, on the homepage: false"),
    ).toBeInTheDocument();
    expect(screen.getByText("the footer")).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(
      screen.getByRole("link", { name: "Skip to content" }),
    ).toHaveAttribute("href", "#main");
  });

  it("lists the five pages beside it, this one marked", () => {
    renderPage(1);

    const nav = screen.getByRole("navigation", {
      name: "Test strategy pages",
    });
    const steps = within(within(nav).getByRole("list")).getAllByRole("link");
    expect(steps.map(({ textContent }) => textContent)).toEqual([
      "01Risk analysis",
      "02Test levels",
      "03Automation framework",
      "04Quality gates",
      "05Test effectiveness",
    ]);
    // The number is decoration: the list already gives the order.
    expect(steps[1]).toHaveAccessibleName("Test levels");
    expect(steps[1]).toHaveAttribute("aria-current", "page");
    expect(steps.filter((step) => step.hasAttribute("aria-current"))).toEqual([
      steps[1],
    ]);
    // The strategy's name over the list is plain text since 2026-12-13,
    // when the hub page it linked to went: there is nowhere to lead. It is
    // the paragraph StepNavTitle renders, with no link inside it.
    expect(within(nav).getByText("How this site is tested").tagName).toBe("P");
    expect(
      within(nav).queryByRole("link", { name: "How this site is tested" }),
    ).toBeNull();
  });

  it("gives each part a heading with an id to link to", () => {
    renderPage(0);

    const headings = screen.getAllByRole("heading", { level: 2 });
    expect(headings.map(({ textContent }) => textContent)).toEqual([
      "Approach",
      "Scope",
      "Product risks",
      "Traceability",
    ]);
    expect(headings[3]).toHaveAttribute("id", "traceability");
  });

  it("ends on its parts: the list beside them is the way on and back", () => {
    renderPage(4);

    // The previous/next band and its "last read through" line left on
    // 2026-12-13; looked for so they stay gone.
    expect(
      screen.queryByRole("navigation", { name: "Previous and next page" }),
    ).toBeNull();
    expect(screen.queryByText(/Last read through/)).toBeNull();
  });

  // The hub page at /this-site/ went on 2026-12-13, at the user's word,
  // and took these with it: its hero line ("Built in my own time" /
  // "Tested on every push"), its opening paragraph, the site's case study
  // and the list of the five pages with their summaries. The top bar's
  // "This site" item opens the pages instead. Looked for here so none of it
  // comes back by accident.
  it("shows nothing of the hub that stood at /this-site/", () => {
    renderPage(2);

    expect(
      screen.getByRole("heading", { level: 1, name: "Automation framework" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Built in my own time")).toBeNull();
    expect(screen.queryByText("Tested on every push")).toBeNull();
    expect(screen.queryByText(/Nothing ships unless every gate passes/)).toBe(
      null,
    );
    expect(screen.queryByRole("region", { name: "This site" })).toBeNull();
    expect(
      screen.queryByRole("list", { name: "Test strategy pages" }),
    ).toBeNull();
  });
});
