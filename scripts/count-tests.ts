// Counts the tests, so no document has to carry a number someone typed in and
// then forgot: the README's "At a glance" table and the floors in the site's
// own case study (pipelineData.ts, projectsData.ts) are read from here.
//   node scripts/count-tests.ts                   run Vitest once, list Playwright
//   node scripts/count-tests.ts <vitest.json>     read a Vitest JSON report instead
// Playwright is only listed (`--list` builds nothing and starts no server).
// Vitest is really run, since `vitest list` leaves out the cases of it.each;
// pass a report from a run already made (`--reporter=json`) to skip that.
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

interface ListedTest {
  projectName: string;
}

interface ListedSpec {
  title: string;
  tags?: string[];
  tests: ListedTest[];
}

interface ListedSuite {
  suites?: ListedSuite[];
  specs?: ListedSpec[];
}

interface Listing {
  suites: ListedSuite[];
}

interface VitestReport {
  numTotalTests: number;
}

interface E2ECount {
  tests: number;
  runs: number;
  byProject: Map<string, number>;
  smokeTests: number;
  smokeRuns: number;
}

const specsOf = (suite: ListedSuite): ListedSpec[] => [
  ...(suite.specs ?? []),
  ...(suite.suites ?? []).flatMap(specsOf),
];

const isSmoke = (spec: ListedSpec) =>
  (spec.tags ?? []).includes("smoke") ||
  (spec.tags ?? []).includes("@smoke") ||
  spec.title.includes("@smoke");

const countListing = (listing: Listing): E2ECount => {
  const specs = listing.suites.flatMap(specsOf);
  const byProject = new Map<string, number>();
  for (const { projectName } of specs.flatMap((spec) => spec.tests)) {
    byProject.set(projectName, (byProject.get(projectName) ?? 0) + 1);
  }
  const smoke = specs.filter(isSmoke);
  return {
    tests: specs.filter((spec) => spec.tests.length > 0).length,
    runs: specs.reduce((sum, spec) => sum + spec.tests.length, 0),
    byProject,
    smokeTests: smoke.length,
    smokeRuns: smoke.reduce((sum, spec) => sum + spec.tests.length, 0),
  };
};

const listPlaywright = (safari: boolean): Listing => {
  const result = spawnSync(
    "npx",
    ["playwright", "test", "--list", "--reporter=json"],
    {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, SAFARI: safari ? "1" : "" },
    },
  );
  if (result.status !== 0) {
    console.error(result.stderr);
    process.exit(1);
  }
  return JSON.parse(result.stdout) as Listing;
};

const countUnit = async (reportPath?: string): Promise<number> => {
  let path = reportPath;
  if (!path) {
    path = join(await mkdtemp(join(tmpdir(), "count-tests-")), "vitest.json");
    const result = spawnSync(
      "npx",
      ["vitest", "run", "--reporter=json", `--outputFile=${path}`],
      { encoding: "utf8", stdio: ["ignore", "ignore", "inherit"] },
    );
    if (result.status !== 0) {
      console.error("Vitest failed, so its count would be wrong.");
      process.exit(1);
    }
  }
  const report = JSON.parse(await readFile(path, "utf8")) as VitestReport;
  return report.numTotalTests;
};

const projects = (count: E2ECount) =>
  [...count.byProject].map(([name, runs]) => `${name} ${runs}`).join(", ");

const main = async () => {
  const unit = await countUnit(process.argv[2]);
  const chrome = countListing(listPlaywright(false));
  const safari = countListing(listPlaywright(true));

  console.log(`Unit and component tests: ${unit}`);
  console.log(
    `End-to-end tests: ${chrome.tests}, run ${chrome.runs} times in Chrome (${projects(chrome)})`,
  );
  console.log(
    `Smoke tests: ${chrome.smokeTests}, run ${chrome.smokeRuns} times in Chrome`,
  );
  console.log(
    `Safari: ${safari.runs} runs across ${safari.byProject.size} projects (${projects(safari)})`,
  );
};

await main();
