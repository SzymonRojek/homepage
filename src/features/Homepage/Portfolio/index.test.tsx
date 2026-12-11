import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { themeLight } from "../../../core/App/theme";
import projectViewReducer from "./projectViewSlice";
import { Portfolio } from ".";

// Two small case studies keep the jsdom render fast; the real content is
// covered by the Playwright suite.
vi.mock("./projectsData", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./projectsData")>();
  const caseStudy = {
    summary: "Summary.",
    developer: { headline: "Built.", points: [], stack: [] },
    tester: { headline: "Tested.", points: [], stack: [] },
    problem: [],
    constraints: [],
    diagrams: [],
    decisions: [],
    quality: [],
  };
  return {
    ...actual,
    projects: ["first", "second"].map((repo) => ({
      title: repo,
      repo,
      language: "TypeScript",
      description: "A project.",
      category: "Testing",
      caseStudy,
    })),
  };
});

// The unit tests share one jsdom and one module cache a worker (isolate:
// false in vite.config.ts), so the modules that read the two mocked projects
// as they loaded (projectViewSlice builds its list of case studies from
// them) would stay cached for the next file in the worker, which then saw
// "first" and "second" in place of the real repos. Whether it failed
// depended on the order the files ran in.
afterAll(() => {
  vi.resetModules();
});

const renderPortfolio = () =>
  render(
    <Provider
      store={configureStore({ reducer: { projectView: projectViewReducer } })}
    >
      <ThemeProvider theme={themeLight}>
        <Portfolio />
      </ThemeProvider>
    </Provider>,
  );

const lensHeadings = () =>
  screen
    .queryAllByRole("heading", { level: 4 })
    .map(({ textContent }) => textContent)
    .filter((text) => text?.startsWith("How I"));

describe("Portfolio", () => {
  beforeEach(() => {
    // jsdom has no layout, so scrollIntoView does not exist there.
    Element.prototype.scrollIntoView = () => {};
  });

  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("opens with its heading, one big line and the intro", () => {
    renderPortfolio();

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "This site",
    });
    expect(heading).not.toHaveAttribute("data-number");
    const line = heading.nextElementSibling;
    expect(line).toHaveTextContent(
      /^Built in my own time Tested on every push$/,
    );
    // Two lines, one under the other.
    expect(
      Array.from(line?.children ?? [], ({ textContent }) => textContent),
    ).toEqual(["Built in my own time", "Tested on every push"]);
    expect(line?.nextElementSibling).toHaveTextContent(
      /^I built this site to learn test automation hands-on: how a Playwright framework and a CI pipeline work on a live product\./,
    );
  });

  // Whole sentences in colour, the first in the code colour and the second
  // in the testing one, with no word picked out (the user, 2026-11-30; for a
  // day the key words of each stood on a block of their own).
  it("colours each sentence whole, one side each, with no word picked out", () => {
    renderPortfolio();

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "This site",
    });
    const rows = Array.from(heading.nextElementSibling?.children ?? []);
    expect(rows).toHaveLength(2);
    for (const row of rows) {
      expect(row.tagName).toBe("SPAN");
      // Its text alone: no element inside it.
      expect(row.children).toHaveLength(0);
    }
    const [built, tested] = rows;
    expect(built.textContent).toBe("Built in my own time");
    expect(tested.textContent).toBe("Tested on every push");
    expect(screen.getByText("Built in my own time")).toBe(built);
    expect(screen.getByText("Tested on every push")).toBe(tested);
    // One side each, so the two are styled apart.
    expect(built.className).not.toBe(tested.className);
  });

  it("starts with every case study closed, as cards", () => {
    renderPortfolio();

    expect(screen.getAllByRole("button", { name: /^Case study/ })).toHaveLength(
      2,
    );
    expect(screen.queryByRole("article")).toBeNull();
    expect(lensHeadings()).toEqual([]);
  });

  it("opens a case study with both sides, tester first", () => {
    renderPortfolio();
    fireEvent.click(screen.getAllByRole("button", { name: /^Case study/ })[0]);

    expect(lensHeadings()).toEqual(["How I proved it works", "How I built it"]);
  });
});
