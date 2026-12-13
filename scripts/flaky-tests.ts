// Lists the tests that passed only on a retry, from a Playwright JSON report.
// CI retries a failed test once, so a flaky test reports as an ordinary pass
// and would otherwise wait for the monthly Flaky run to be seen: ci.yml
// appends this to the run's summary instead, the day it happens. It informs
// and never fails, like the assertions job; a run that fell before the suite
// wrote a report just says so.
//   node scripts/flaky-tests.ts test-results/report.json
import { readFile } from "node:fs/promises";

interface TestEntry {
  projectName: string;
  status: "expected" | "unexpected" | "flaky" | "skipped";
}

interface Spec {
  title: string;
  file?: string;
  line: number;
  tests: TestEntry[];
}

interface Suite {
  file?: string;
  suites?: Suite[];
  specs?: Spec[];
}

export interface Report {
  suites: Suite[];
}

const collect = (suites: Suite[], found: Spec[] = []): Spec[] => {
  for (const suite of suites) {
    for (const spec of suite.specs ?? []) found.push(spec);
    collect(suite.suites ?? [], found);
  }
  return found;
};

// The summary's lines: a heading, then one line per test that needed its
// retry, "file:line title (project)", or the all-clear.
export const flakyLines = (report: Report): string[] => {
  const flaky = collect(report.suites).flatMap((spec) =>
    spec.tests
      .filter(({ status }) => status === "flaky")
      .map(
        ({ projectName }) =>
          `- \`${spec.file ?? "?"}:${spec.line}\` ${spec.title} (${projectName})`,
      ),
  );

  if (flaky.length === 0) {
    return ["No test needed its retry."];
  }
  return [
    `## ${flaky.length} test${flaky.length === 1 ? "" : "s"} passed only on a retry`,
    "",
    ...flaky,
    "",
    "A pass on a retry is a flake: find the cause (the trace is in the run's",
    "playwright-report artifact) rather than letting the monthly Flaky run find it again.",
  ];
};

const main = async (path: string) => {
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch {
    console.log(
      "No Playwright report to read, so nothing to say about flakes.",
    );
    return;
  }
  console.log(flakyLines(JSON.parse(raw) as Report).join("\n"));
};

// Run only as a script, never on import (the test imports flakyLines).
if (process.argv[1]?.endsWith("flaky-tests.ts")) {
  await main(process.argv[2] ?? "test-results/report.json");
}
