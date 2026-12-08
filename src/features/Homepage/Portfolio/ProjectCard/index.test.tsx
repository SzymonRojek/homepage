import { fireEvent, render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it, vi } from "vitest";
import { themeLight } from "../../../../core/App/theme";
import type { Project } from "../projectsData";
import { ProjectCard } from ".";

const project: Project = {
  title: "Talent Outreach",
  repo: "talent-outreach",
  language: "TypeScript",
  category: "Testing",
  description: "A longer description.",
  teaser: "Job offers to the right candidates.",
  facts: ["Recruitment tool", "Unit, API and e2e tests"],
};

const renderCard = (overrides: Partial<Project> = {}, expanded = false) => {
  const onToggle = vi.fn();
  render(
    <ThemeProvider theme={themeLight}>
      <ul>
        <ProjectCard
          project={{ ...project, ...overrides }}
          expanded={expanded}
          onToggle={onToggle}
        />
      </ul>
    </ThemeProvider>,
  );
  return onToggle;
};

describe("ProjectCard", () => {
  it("shows the name, one sentence and facts, without an image", () => {
    renderCard();

    expect(
      screen.getByRole("heading", { level: 3, name: "Talent Outreach" }),
    ).toBeVisible();
    // The card stays short: no repo or language line.
    expect(screen.queryByText(/talent-outreach ·/)).toBeNull();
    expect(
      screen.getByText("Job offers to the right candidates."),
    ).toBeVisible();
    expect(document.querySelector("img")).toBeNull();
    expect(
      within(
        screen.getByRole("list", { name: "Talent Outreach: key facts" }),
      ).getAllByRole("listitem"),
    ).toHaveLength(2);
  });

  it("shows what kind of project it is over the name", () => {
    renderCard({ tag: "Full-stack app" });

    const tag = screen.getByText("Full-stack app");
    expect(tag.nextElementSibling).toBe(
      screen.getByRole("heading", { level: 3, name: "Talent Outreach" }),
    );
  });

  it("shows the CI gates in place of the facts when it has them", () => {
    renderCard({
      gates: {
        checks: [{ name: "npm audit", seconds: 0.5 }],
        result: "Deploy to GitHub Pages",
      },
    });

    expect(
      screen.getByRole("list", {
        name: "Talent Outreach: CI gates, all passing",
      }),
    ).toBeVisible();
    expect(
      screen.queryByRole("list", { name: "Talent Outreach: key facts" }),
    ).toBeNull();
  });

  it("shows numbers in place of the facts when it has them", () => {
    renderCard({
      stats: [
        { value: "200+", label: "unit tests" },
        { value: "63", label: "Playwright flows" },
      ],
    });

    expect(
      within(screen.getByRole("list", { name: "Talent Outreach: in numbers" }))
        .getAllByRole("listitem")
        .map(({ textContent }) => textContent),
    ).toEqual(["200+ unit tests", "63 Playwright flows"]);
    expect(
      screen.queryByRole("list", { name: "Talent Outreach: key facts" }),
    ).toBeNull();
  });

  it("can carry a heading of its own, with no sentence under it", () => {
    renderCard({
      cardTitle: "Nothing ships unless every gate passes.",
      teaser: undefined,
    });

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Nothing ships unless every gate passes.",
      }),
    ).toBeVisible();
    expect(screen.queryByText("A longer description.")).toBeNull();
  });

  it("can carry the name alone as its heading, with its sentence under it", () => {
    renderCard({
      title: "Talent Outreach: job offers",
      cardTitle: "Talent Outreach",
    });

    expect(
      screen.getByRole("heading", { level: 3, name: "Talent Outreach" }),
    ).toBeVisible();
    expect(
      screen.getByText("Job offers to the right candidates."),
    ).toBeVisible();
  });

  // The app itself, last in the card: a screen reader meets the words and
  // the buttons first, then the pictures.
  it("shows the app's screenshots after its buttons when it has them", () => {
    const shot = { src: "shot.webp", small: "shot-small.webp" };
    renderCard({
      featured: true,
      screens: {
        desktopAlt: "The dashboard on a desktop",
        phoneAlt: "The dashboard on a phone",
        light: { desktop: shot, phone: shot },
        dark: { desktop: shot, phone: shot },
      },
    });

    const images = screen.getAllByRole("img");
    expect(images.map((image) => image.getAttribute("alt"))).toEqual([
      "The dashboard on a desktop",
      "The dashboard on a phone",
    ]);
    const code = screen.getByRole("link", { name: /^Code/ });
    expect(
      code.compareDocumentPosition(images[0]) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("falls back to the description without a teaser", () => {
    renderCard({ teaser: undefined, facts: undefined });

    expect(screen.getByText("A longer description.")).toBeVisible();
  });

  it("names the project in each button for screen readers", () => {
    renderCard({ demoUrl: "https://demo.example" });

    expect(
      screen.getByRole("button", { name: "Case study: Talent Outreach" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Demo: Talent Outreach (opens in a new tab)",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: "Code: Talent Outreach (opens in a new tab)",
      }),
    ).toBeInTheDocument();
  });

  it("warns above the buttons where the hosting makes a visitor wait", () => {
    renderCard({
      demoUrl: "https://demo.example",
      demoNote: "Hosted free, so the first load wakes the server.",
    });

    expect(
      screen.getByText("Hosted free, so the first load wakes the server."),
    ).toBeVisible();
  });

  it("keeps that warning out of a card with no demo to wait for", () => {
    renderCard({
      demoNote: "Hosted free, so the first load wakes the server.",
    });

    expect(screen.queryByText(/first load/)).toBeNull();
  });

  it("links to the code, and to a demo only when there is one", () => {
    renderCard();

    const code = screen.getByRole("link", { name: /^Code/ });
    expect(code).toHaveAttribute(
      "href",
      "https://github.com/SzymonRojek/talent-outreach",
    );
    expect(code).toHaveAttribute("target", "_blank");
    expect(code).toHaveAttribute("rel", "noreferrer");
    expect(screen.queryByRole("link", { name: /^Demo/ })).toBeNull();
  });

  it("shows the demo link when there is one", () => {
    renderCard({ demoUrl: "https://example.com" });

    expect(screen.getByRole("link", { name: /^Demo/ })).toHaveAttribute(
      "href",
      "https://example.com",
    );
  });

  it("opens the case study with a button that says whether it is open", () => {
    const onToggle = renderCard();

    const button = screen.getByRole("button", { name: /^Case study/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).not.toHaveAttribute("aria-controls");

    fireEvent.click(button);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("keeps its label once open and points at the open case study", () => {
    renderCard({}, true);

    const button = screen.getByRole("button", { name: /^Case study/ });
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveAttribute(
      "aria-controls",
      "case-study-talent-outreach",
    );
  });
});
