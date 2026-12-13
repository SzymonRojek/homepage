import { render, screen, within } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { Blocks } from ".";
import type { Block } from "../pagesData";

const renderBlocks = (blocks: Block[]) =>
  render(
    <ThemeProvider theme={themeLight}>
      <h2 id="risks">Risks</h2>
      <Blocks blocks={blocks} labelledBy="risks" />
    </ThemeProvider>,
  );

describe("Blocks", () => {
  it("writes paragraphs, with code in backticks shown as code", () => {
    renderBlocks([
      {
        kind: "text",
        paragraphs: ["Run `npm test` first.", "Then the rest, a ` alone."],
      },
    ]);

    const code = screen.getByText("npm test");
    expect(code.tagName).toBe("CODE");
    expect(code.parentElement).toHaveTextContent("Run npm test first.");
    expect(screen.getByText("Then the rest, a ` alone.").tagName).toBe("P");
  });

  it("writes a list", () => {
    renderBlocks([{ kind: "list", items: ["One", "Two"] }]);

    expect(
      within(screen.getByRole("list")).getAllByRole("listitem"),
    ).toHaveLength(2);
  });

  it("writes a table whose first column names each row", () => {
    renderBlocks([
      {
        kind: "table",
        columns: ["Risk", "Likelihood"],
        rows: [
          ["R1", "Low"],
          ["R2", "High"],
        ],
      },
    ]);

    // Named by the part's heading.
    const table = screen.getByRole("table", { name: "Risks" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map(({ textContent }) => textContent),
    ).toEqual(["Risk", "Likelihood"]);
    expect(
      within(table)
        .getAllByRole("rowheader")
        .map(({ textContent }) => textContent),
    ).toEqual(["R1", "R2"]);
    // On phones each cell is shown under its column's name.
    expect(within(table).getByRole("cell", { name: "High" })).toHaveAttribute(
      "data-label",
      "Likelihood",
    );
  });
});
