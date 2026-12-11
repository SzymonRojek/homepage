import type { Locator, Page } from "@playwright/test";

// Experience: the jobs, newest first.
export class Experience {
  readonly root: Locator;
  // Each job is an article; a rule parts one from the next.
  readonly jobs: Locator;
  // The job's points.
  readonly points: Locator;
  // The words marked in the big line the section opens on.
  readonly marked: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "Experience" });
    this.jobs = this.root.getByRole("article");
    this.points = this.root.getByRole("listitem");
    this.marked = this.root.locator("mark");
  }

  // The small label over the big line: the section's name and the job's
  // period, found by its words.
  label(words: string) {
    return this.root.getByText(words, { exact: true });
  }
}
