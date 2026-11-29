import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { HowIUseAI } from ".";

const renderHowIUseAI = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <HowIUseAI />
    </ThemeProvider>,
  );

const section = () => screen.getByRole("region", { name: "How I use AI" });

describe("HowIUseAI", () => {
  it("is named by its heading, with no number", () => {
    renderHowIUseAI();

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "How I use AI",
    });
    expect(section()).toBe(heading.closest("section"));
    // The numbers went with the labels on 2026-11-29: the heading is for
    // screen readers only now.
    expect(heading).not.toHaveAttribute("data-number");
    expect(heading).toHaveTextContent(/^How I use AI$/);
  });

  it("opens on the line that holds the section together", () => {
    renderHowIUseAI();

    expect(section()).toHaveTextContent("The judgement is mine");
    expect(within(section()).getByText("mine").tagName).toBe("EM");
  });

  it("pairs what the agent does with what I do, as a real table", () => {
    renderHowIUseAI();

    const table = within(section()).getByRole("table", {
      name: "What the agent does, and what I do",
    });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map(({ textContent }) => textContent),
    ).toEqual(["The agent", "Me"]);
    // Four pairs, each a row: the agent's cell, then mine.
    const rows = within(table).getAllByRole("row").slice(1);
    expect(rows).toHaveLength(4);
    rows.forEach((row) => {
      expect(within(row).getAllByRole("cell")).toHaveLength(2);
    });
  });

  it("leads with the check I built, each answer under a short lead", () => {
    renderHowIUseAI();

    // Strongest claim first since 2026-11-21: a visitor who skims reads the
    // first row, so it is the one with a result in it.
    const rows = within(section()).getAllByRole("row").slice(1);
    expect(rows[0]).toHaveTextContent("It caught a real undeclared change");
    expect(rows[3]).toHaveTextContent("decide whether an agent is worth it");
    // My side of each row opens on its lead, in bold, before the answer.
    const leads = rows.map((row) => {
      const mine = within(row).getAllByRole("cell")[1];
      const lead = mine.querySelector("strong");
      expect(mine.textContent?.startsWith(`${lead?.textContent} `)).toBe(true);
      return lead?.textContent;
    });
    expect(leads).toEqual([
      "I built this one",
      "I test what it writes",
      "I ask the questions",
      "I decide if it’s worth it",
    ]);
  });

  it("does not reuse the ticked stages of How I test", () => {
    renderHowIUseAI();

    // How I test skims as stages of ticked points; this one must not, or the
    // two read as the same template. No diagram either: a loop and a flow
    // were both tried and dropped on 2026-10-19.
    expect(within(section()).queryAllByRole("list")).toHaveLength(0);
    expect(section().textContent).not.toContain("✓");
  });

  it("claims only the work I did myself", () => {
    renderHowIUseAI();

    // I built the spec-change check: agent instructions and a pipeline.
    expect(section()).toHaveTextContent(
      "I built it: the agent instructions and the pipeline",
    );
    // The agent pilot was built by other engineers; I tested it and reported
    // the gaps, so nothing here says I wrote or piloted those agents.
    expect(section()).toHaveTextContent(
      "our engineers built and released to us",
    );
    expect(
      within(section()).queryByText(/agentic testing procedures/i),
    ).toBeNull();
    expect(within(section()).queryByText(/^Pilot in-house/i)).toBeNull();
  });

  it("keeps clients, systems and internal tools confidential", () => {
    renderHowIUseAI();

    expect(
      within(section()).queryByText(
        /TestPilot|MCP|Broadridge|SharePoint|\bPBI\b/,
      ),
    ).toBeNull();
  });
});
