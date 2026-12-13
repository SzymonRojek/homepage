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

  // The big line, "Built in my own time / Tested on every push", became the
  // hub's hero on 2026-12-13 (ThisSite): the section opens on its intro now.
  it("opens on the card alone, with no big line or intro", () => {
    renderPortfolio();

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "This site",
    });
    expect(heading).not.toHaveAttribute("data-number");
    // The card comes straight after the name: the section's intro went into
    // the hub's own opening text on 2026-12-13, and the big line became
    // that page's hero the same day.
    expect(heading.nextElementSibling).toHaveAttribute(
      "aria-label",
      "Case studies",
    );
    expect(screen.queryByText("Built in my own time")).not.toBeInTheDocument();
    expect(screen.queryByText("Tested on every push")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/I built this site to learn/),
    ).not.toBeInTheDocument();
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

  it("does not list the strategy's pages: the bar's panel and the hub do", () => {
    renderPortfolio();

    expect(
      screen.queryByRole("link", { name: "Risk analysis" }),
    ).not.toBeInTheDocument();
  });
});
