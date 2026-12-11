import type { Locator, Page } from "@playwright/test";

// Skills & learning: the skills, the tools, the languages, and what I am
// still learning.
export class Skills {
  readonly root: Locator;
  // The four lists, then the three rows under them, each named by a heading
  // of its own.
  readonly headings: Locator;
  // Learning stands apart on a soft card: the block around its list.
  readonly learningCard: Locator;
  readonly courses: Locator;

  constructor(page: Page) {
    this.root = page.getByRole("region", { name: "Skills & learning" });
    this.headings = this.root.getByRole("heading", { level: 3 });
    const learning = this.list("Courses and certifications");
    this.learningCard = learning.locator("..");
    this.courses = learning.getByRole("listitem");
  }

  // A list's or a row's heading, by its name.
  heading(name: string) {
    return this.root.getByRole("heading", { name, exact: true });
  }

  // The square drawn before a heading. It is drawn by CSS, so it is read
  // from the pseudo-element.
  square(name: string) {
    return this.heading(name).evaluate((heading) => {
      const { backgroundColor, backgroundImage } = getComputedStyle(
        heading,
        "::before",
      );
      return { backgroundColor, backgroundImage };
    });
  }

  // A list by its accessible name: "Testing skills", "Tools", "Languages"...
  list(name: string, options: { exact?: boolean } = {}) {
    return this.root.getByRole("list", { name, ...options });
  }

  // A list's entries.
  items(name: string, options: { exact?: boolean } = {}) {
    return this.list(name, options).getByRole("listitem");
  }
}
