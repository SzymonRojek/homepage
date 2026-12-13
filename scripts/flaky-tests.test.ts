import { describe, expect, it } from "vitest";
import { flakyLines, type Report } from "./flaky-tests";

const report = (statuses: ("expected" | "flaky")[]): Report => ({
  suites: [
    {
      file: "hero.spec.ts",
      specs: [
        {
          title: "shows the headline",
          file: "hero.spec.ts",
          line: 10,
          tests: [{ projectName: "desktop", status: statuses[0] }],
        },
      ],
      suites: [
        {
          specs: [
            {
              title: "keeps the photo in balance",
              file: "hero.spec.ts",
              line: 42,
              tests: [
                { projectName: "desktop", status: statuses[1] },
                { projectName: "mobile", status: statuses[1] },
              ],
            },
          ],
        },
      ],
    },
  ],
});

describe("flakyLines", () => {
  it("names each test that passed only on a retry, with file, line and project", () => {
    const lines = flakyLines(report(["expected", "flaky"]));

    expect(lines[0]).toBe("## 2 tests passed only on a retry");
    expect(lines).toContain(
      "- `hero.spec.ts:42` keeps the photo in balance (desktop)",
    );
    expect(lines).toContain(
      "- `hero.spec.ts:42` keeps the photo in balance (mobile)",
    );
    expect(lines.join("\n")).not.toContain("shows the headline");
  });

  it("gives the all-clear when no test needed its retry", () => {
    expect(flakyLines(report(["expected", "expected"]))).toEqual([
      "No test needed its retry.",
    ]);
  });
});
