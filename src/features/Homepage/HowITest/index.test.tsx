import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { howITest } from "../howITestData";
import { HowITest } from ".";

// The width the browser reports: the stages in a row (from 992px) or in a
// column. Left out, the browser has said nothing, as in the build.
const atWidth = (inARow: boolean) => {
  let listener: (() => void) | undefined;
  const media = {
    matches: inARow,
    addEventListener: vi.fn((_type: string, callback: () => void) => {
      listener = callback;
    }),
    removeEventListener: vi.fn(),
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => media),
  );
  return {
    media,
    turn: (toRow: boolean) =>
      act(() => {
        media.matches = toRow;
        listener?.();
      }),
  };
};

afterEach(() => {
  vi.unstubAllGlobals();
});

const renderHowITest = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <HowITest />
    </ThemeProvider>,
  );

const stageTitles = [
  "Static SQL audit",
  "Rules & Gherkin",
  "SQL reconciliation",
  "Root-cause analysis",
];

// A stage's button is named by its phase, title and motto; found here by
// its title.
const stage = (title: string) =>
  screen.getByRole("button", { name: (name) => name.includes(title) });
// A stage's details, shown or not, reached through its button's
// aria-controls (a hidden element has no accessible name to find it by).
const details = (title: string) => {
  const panel = document.getElementById(
    stage(title).getAttribute("aria-controls") ?? "",
  );
  expect(panel).toHaveAttribute("role", "region");
  return panel as HTMLElement;
};

describe("HowITest", () => {
  it("is a named section that opens with my story, then the pipeline", () => {
    atWidth(true);
    renderHowITest();

    const section = screen.getByRole("region", { name: "How I test" });
    const story = within(section).getByRole("article", {
      name: "Beyond the obvious bugs",
    });
    expect(story.compareDocumentPosition(stage(stageTitles[0]))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(within(story).getByText("obvious").tagName).toBe("EM");
    expect(
      within(story).getByText(/^I don’t just test|^I don't just test/),
    ).toBeInTheDocument();
    // Removed on purpose: "Why it matters", the punchline under the title,
    // the WHERE clause case, and the bug drawn behind the story.
    expect(within(section).queryByText(/Why it matters/)).toBeNull();
    expect(within(section).queryByText(/The best bugs/)).toBeNull();
    expect(within(section).queryByText(/WHERE clause/)).toBeNull();
    expect(section.querySelector(":scope > svg")).toBeNull();
  });

  it("shows the four stages in order, numbered from 00, each a heading", () => {
    atWidth(true);
    renderHowITest();

    const section = screen.getByRole("region", { name: "How I test" });
    // The story's title first, then one heading per stage.
    const headings = within(section)
      .getAllByRole("heading", { level: 3 })
      .slice(1);
    expect(headings.map((heading) => heading.textContent?.slice(0, 2))).toEqual(
      ["00", "01", "02", "03"],
    );
    // Each button is named by the words on it (Label in Name), the number
    // and the state left out.
    headings.forEach((heading, index) => {
      const { phase, title, motto } = howITest.stages[index];
      expect(within(heading).getByRole("button")).toHaveAccessibleName(
        `${phase} ${title} ${motto}`,
      );
      expect(heading.querySelector("[aria-hidden]")).toHaveTextContent(
        `0${index}`,
      );
    });
  });

  it("draws a track over the stages, and a small drawing on each, for the eye alone", () => {
    atWidth(true);
    renderHowITest();

    // Since 2026-12-02 (proposals 2 and 5 of the user's list). Before the
    // browser has scrolled, the build's copy shows the track full: no
    // point marked unreached.
    const section = screen.getByRole("region", { name: "How I test" });
    const points = section.querySelectorAll("[data-step]");
    // A point per stage on the line over the row, and one per card beside
    // the line down a column; each layout shows its own.
    expect(points).toHaveLength(stageTitles.length * 2);
    for (const point of points) {
      expect(point.closest("[aria-hidden='true']")).not.toBeNull();
    }
    // A drawing on each stage, hidden from screen readers, so each button
    // keeps its own words as its name.
    for (const title of stageTitles) {
      const drawing = stage(title).querySelector("svg");
      expect(drawing).not.toBeNull();
      expect(drawing!.closest("[aria-hidden='true']")).not.toBeNull();
    }
  });

  describe("in a row", () => {
    it("opens the first stage, with its checks, catches and tools", () => {
      atWidth(true);
      renderHowITest();

      const first = stage("Static SQL audit");
      expect(first).toHaveAttribute("aria-expanded", "true");
      // One stage is always open in a row: the open one can't be closed.
      expect(first).toHaveAttribute("aria-disabled", "true");
      expect(within(first).getByText("Viewing details")).toBeVisible();
      expect(within(first).getByText("See details")).not.toBeVisible();
      expect(
        within(stage("SQL reconciliation")).getByText("See details"),
      ).toBeVisible();
      expect(
        within(stage("SQL reconciliation")).getByText("Viewing details"),
      ).not.toBeVisible();
      stageTitles
        .slice(1)
        .forEach((title) =>
          expect(stage(title)).toHaveAttribute("aria-expanded", "false"),
        );

      const panel = details("Static SQL audit");
      expect(panel).toBeVisible();
      expect(first).toHaveAttribute("aria-controls", panel.id);
      expect(
        within(panel)
          .getAllByRole("listitem")
          .slice(0, 4)
          .map(({ textContent }) => textContent),
      ).toEqual(howITest.stages[0].checks);
      expect(within(panel).getByText("What I catch in practice")).toBeVisible();
      expect(
        within(within(panel).getByRole("list", { name: "Tools and artefacts" }))
          .getAllByRole("listitem")
          .map(({ textContent }) => textContent),
      ).toEqual(["Stored procedures", "Mapping docs", "Design reviews"]);
      expect(details("SQL reconciliation")).not.toBeVisible();
    });

    it.each([1, 2, 3])(
      "opens stage %i on a click, closing the one before",
      (index) => {
        atWidth(true);
        renderHowITest();

        fireEvent.click(stage(stageTitles[index]));

        expect(stage(stageTitles[index])).toHaveAttribute(
          "aria-expanded",
          "true",
        );
        expect(stage("Static SQL audit")).toHaveAttribute(
          "aria-expanded",
          "false",
        );
        expect(details(stageTitles[index])).toBeVisible();
        expect(details("Static SQL audit")).not.toBeVisible();
        expect(
          within(details(stageTitles[index])).getByText(
            howITest.stages[index].catches,
          ),
        ).toBeVisible();
      },
    );

    it("keeps a stage open when it is clicked again", () => {
      atWidth(true);
      renderHowITest();

      fireEvent.click(stage("Static SQL audit"));

      expect(stage("Static SQL audit")).toHaveAttribute(
        "aria-expanded",
        "true",
      );
    });
  });

  describe("in a column", () => {
    it("starts with every stage closed", () => {
      atWidth(false);
      renderHowITest();

      stageTitles.forEach((title) => {
        expect(stage(title)).toHaveAttribute("aria-expanded", "false");
        expect(stage(title)).not.toHaveAttribute("aria-disabled");
        expect(details(title)).not.toBeVisible();
      });
    });

    it("opens a stage on a tap and closes it on another", () => {
      atWidth(false);
      renderHowITest();

      fireEvent.click(stage("Rules & Gherkin"));
      expect(stage("Rules & Gherkin")).toHaveAttribute("aria-expanded", "true");
      expect(details("Rules & Gherkin")).toBeVisible();

      // Another stage takes its place.
      fireEvent.click(stage("SQL reconciliation"));
      expect(stage("Rules & Gherkin")).toHaveAttribute(
        "aria-expanded",
        "false",
      );
      expect(stage("SQL reconciliation")).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      // The same stage again closes it, leaving none open.
      fireEvent.click(stage("SQL reconciliation"));
      stageTitles.forEach((title) =>
        expect(stage(title)).toHaveAttribute("aria-expanded", "false"),
      );
    });

    it("opens the first stage once the window widens into a row", () => {
      const { turn, media } = atWidth(false);
      const { unmount } = renderHowITest();

      turn(true);
      expect(stage("Static SQL audit")).toHaveAttribute(
        "aria-expanded",
        "true",
      );

      unmount();
      expect(media.removeEventListener).toHaveBeenCalled();
    });
  });

  it("still opens stages where the browser can't say how wide it is", () => {
    // No matchMedia: CSS shows the first stage in a row, and a click works.
    renderHowITest();

    stageTitles.forEach((title) =>
      expect(stage(title)).toHaveAttribute("aria-expanded", "false"),
    );
    fireEvent.click(stage("Root-cause analysis"));
    expect(stage("Root-cause analysis")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  it("keeps every stage's details in the page, the closed ones hidden", () => {
    atWidth(true);
    renderHowITest();

    // Search engines and the build's copy read all four.
    howITest.stages.forEach(({ title, checks }) =>
      expect(details(title)).toHaveTextContent(checks[0]),
    );
  });

  it("keeps the facts confirmed in the user's words", () => {
    atWidth(true);
    renderHowITest();

    expect(details("Rules & Gherkin")).toHaveTextContent(
      "Positive, negative & boundary cases derived from mapping rules",
    );
    expect(details("SQL reconciliation")).toHaveTextContent(
      "Source-to-target completeness: counts, totals & field values",
    );
    expect(details("Root-cause analysis")).toHaveTextContent(
      "Anomalies chased with exploratory SQL, beyond scripted tests",
    );
  });

  it("keeps clients and systems confidential", () => {
    atWidth(true);
    renderHowITest();

    expect(
      screen.getByRole("article", { name: "Beyond the obvious bugs" }),
    ).toHaveTextContent("I test the logic that moves it");
    // No internal system names, only the approach.
    expect(
      screen.getByRole("region", { name: "How I test" }).textContent,
    ).not.toMatch(/SunStar|Sirius|\bAST\b/);
  });
});
