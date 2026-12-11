import type { Locator, Page } from "@playwright/test";

// How I use AI: a big line, then rows that pair what the agent does with
// what I do.
export class HowIUseAI {
  readonly root: Locator;
  // The rows' headings, their leads.
  readonly leads: Locator;
  // "mine" in the big line, which stands on a block of the accent.
  readonly marked: Locator;
  // The column names over the rows on a desktop: aria-hidden, so found by
  // test id.
  readonly columns: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "How I use AI" });
    this.leads = this.root.getByRole("heading", { level: 3 });
    this.marked = this.root.getByText("mine", { exact: true });
    this.columns = page.getByTestId("how-i-use-ai-columns");
  }

  // A row's heading, by its lead.
  lead(lead: string) {
    return this.root.getByRole("heading", { name: lead });
  }

  // A row: its heading, then the agent's part and mine.
  row(lead: string) {
    return this.root
      .getByRole("heading", { level: 3, name: lead })
      .locator("..");
  }

  agentPart(lead: string) {
    return this.row(lead)
      .getByRole("paragraph")
      .filter({ hasText: /^The agent / });
  }

  myPart(lead: string) {
    return this.row(lead).getByRole("paragraph").filter({ hasText: /^Me / });
  }
}
