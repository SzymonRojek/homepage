import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { HowIUseAI } from ".";
import { howIUseAI } from "../howIUseAIData";
import { deskPhoto } from "./deskPhoto";

const renderHowIUseAI = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <HowIUseAI />
    </ThemeProvider>,
  );

const section = () => screen.getByRole("region", { name: "How I use AI" });

const leads = [
  "I built this one",
  "I test what it writes",
  "I ask the questions",
  "I decide if it’s worth it",
];

// A row: the item's heading and the two parts after it.
const row = (lead: string) =>
  within(section()).getByRole("heading", { level: 3, name: lead })
    .parentElement as HTMLElement;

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

  it("opens on the photograph of my two screens, the line and its lead on it", () => {
    renderHowIUseAI();

    // Since 2026-12-18 the picture is this section's opening, not a strip
    // of its own between the sections: the big line and the lead stand on
    // it and a wave closes it. The photograph is content, so it is named
    // for a screen reader; it is below the fold on every screen, so it
    // waits its turn and carries its own proportions, or the band would
    // change height as it arrives.
    const shot = within(section()).getByRole("img", { name: deskPhoto.alt });
    expect(shot).toHaveAttribute("loading", "lazy");
    expect(shot).toHaveAttribute("decoding", "async");
    expect(shot).toHaveAttribute("width", "1216");
    expect(shot).toHaveAttribute("height", "830");
    // A phone takes a smaller copy of the same frame, for weight alone.
    expect(shot.closest("picture")?.querySelector("source")).toHaveAttribute(
      "media",
      expect.stringContaining("max-width"),
    );

    const band = within(section()).getByText(howIUseAI.lead).closest("div")
      ?.parentElement as HTMLElement;
    expect(band).toContainElement(shot);
    expect(band).toHaveTextContent("The judgement is mine");
    expect(band).toContainElement(screen.getByTestId("aiPhoto-wave"));
  });

  it("shows four rows, titled by their leads, strongest claim first", () => {
    renderHowIUseAI();

    // Strongest claim first since 2026-11-21: a visitor who skims reads the
    // first row, so it is the one with a result in it. No numbers and no
    // category labels (the user, 2026-12-01): each title is the lead alone.
    expect(
      within(section())
        .getAllByRole("heading", { level: 3 })
        .map(({ textContent }) => textContent),
    ).toEqual(leads);
    expect(row(leads[0])).toHaveTextContent(
      "It caught a real undeclared change",
    );
    expect(row(leads[3])).toHaveTextContent(
      "writing the test by hand is faster",
    );
  });

  it("has nothing to press: every row is open", () => {
    renderHowIUseAI();

    // An accordion for a day (2026-12-01), dropped at the user's word: the
    // section reads at rest, as the other sections ask for clicks.
    expect(within(section()).queryAllByRole("button")).toHaveLength(0);
    leads.forEach((lead) => expect(row(lead)).toBeVisible());
  });

  it("names each part, what the agent does and what I do, in every row", () => {
    renderHowIUseAI();

    leads.forEach((lead) => {
      const [, agent, me] = Array.from(row(lead).children);
      // Each part opens on its name, then a space, so a screen reader hears
      // "The agent, Compares…" in the row, whatever the screen shows.
      expect(agent.textContent).toMatch(/^The agent \S/);
      expect(me.textContent).toMatch(/^Me \S/);
    });
    const [, agent, me] = Array.from(row(leads[0]).children);
    expect(agent).toHaveTextContent(
      "Compares the baseline spec with the latest version",
    );
    expect(me).toHaveTextContent("so I built this agent and pipeline");
  });

  it("does not reuse the ticked stages of How I test", () => {
    renderHowIUseAI();

    // How I test skims as stages of ticked points; this one must not, or the
    // two read as the same template. No diagram either: a loop and a flow
    // were both tried and dropped on 2026-10-19. No numbers on the rows.
    expect(within(section()).queryAllByRole("list")).toHaveLength(0);
    expect(section().textContent).not.toContain("✓");
    expect(section().textContent).not.toMatch(/\b0\d\b/);
  });

  it("claims only the work I did myself", () => {
    renderHowIUseAI();

    // I built the spec-change check: the agent and its pipeline.
    expect(section()).toHaveTextContent("I built this agent and pipeline");
    // The agent pilot was built by other engineers; I tested it and reported
    // the gaps, so nothing here says I wrote or piloted those agents.
    expect(section()).toHaveTextContent("a pilot our engineers built");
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
