import { defineConfig, devices } from "@playwright/test";

const isCI = !!process.env.CI;
// Playwright's own Chromium does not install on older macOS, so local runs use Google Chrome.
const channel = isCI ? undefined : "chrome";
// SAFARI=1 runs the suite in WebKit, Safari's engine, instead. WebKit needs macOS 14 or later,
// so CI runs it in a job of its own.
const safari = !!process.env.SAFARI;
// FIREFOX=1 runs the suite in Firefox, Gecko's engine, the one the per-push
// projects lack: the Firefox workflow runs it monthly. One desktop project,
// since Playwright's Firefox has no mobile emulation (no isMobile); and CI
// only, since its Firefox does not install on this Mac's macOS 12.
const firefox = !!process.env.FIREFOX;
// BASE_URL points the suite at a site that is already up, such as the live
// one after a deploy (npm run test:e2e:live), and skips the build and the
// local server. Unset, the suite builds the site and serves it on :4173.
const baseURL = process.env.BASE_URL;
// CHECK_LINKS=1 lets in e2e/links.spec.ts, which fetches every external link:
// the Live workflow runs it against the live site each day. Left out of every
// other run, so another site's outage can never stop a deploy.
const checkLinks = !!process.env.CHECK_LINKS;

export default defineConfig({
  testDir: "./e2e",
  testIgnore: checkLinks ? undefined : "links.spec.ts",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Playwright takes half the machine's cores, which is two on the four-core
  // runner a public repository gets and one on a smaller runner, where the
  // suite would take twice as long. Two either way; a `--workers` on the
  // command line still wins (the Firefox workflow's crash hunt asks for one).
  workers: isCI ? 2 : undefined,
  // In CI a JSON report too: scripts/flaky-tests.ts reads it to put any test
  // that passed only on its retry into the run's summary.
  reporter: isCI
    ? [
        ["github"],
        ["html", { open: "never" }],
        ["json", { outputFile: "test-results/report.json" }],
      ]
    : "list",
  use: {
    baseURL: baseURL ?? "http://localhost:4173/",
    trace: "on-first-retry",
  },
  // Tests tagged @desktop or @mobile run only in the matching project; tablets
  // run the untagged ones. @chromium marks a test the WebKit projects cannot
  // run, such as one that reads the clipboard: only Chromium can be granted it.
  projects: firefox
    ? [
        {
          // Desktop alone; @chromium tests need permissions only Chromium
          // grants, and @mobile ones an emulation Firefox lacks.
          name: "firefox",
          use: { ...devices["Desktop Firefox"] },
          grepInvert: /@mobile|@chromium/,
        },
      ]
    : safari
      ? [
          {
            name: "safari-desktop",
            use: { ...devices["Desktop Safari"] },
            grepInvert: /@mobile|@chromium/,
          },
          {
            // 834px: the menu and the two-column hero.
            name: "safari-ipad",
            use: { ...devices["iPad Pro 11"] },
            grepInvert: /@mobile|@desktop|@chromium/,
          },
          {
            // 1194px: the links in the bar, below the desktop gutters.
            name: "safari-ipad-landscape",
            use: { ...devices["iPad Pro 11 landscape"] },
            grepInvert: /@mobile|@desktop|@chromium/,
          },
          {
            name: "safari-iphone",
            use: { ...devices["iPhone 17"] },
            grepInvert: /@desktop|@chromium/,
          },
          {
            // 375px, a narrow phone.
            name: "safari-iphone-se",
            use: { ...devices["iPhone SE (3rd gen)"] },
            grepInvert: /@desktop|@chromium/,
          },
        ]
      : [
          {
            name: "desktop",
            use: { ...devices["Desktop Chrome"], channel },
            grepInvert: /@mobile/,
          },
          {
            name: "mobile",
            use: { ...devices["Pixel 7"], channel },
            grepInvert: /@desktop/,
          },
        ],
  webServer: baseURL
    ? undefined
    : {
        command: "npm run build && npm run preview -- --port 4173 --strictPort",
        url: "http://localhost:4173/",
        reuseExistingServer: !isCI,
      },
});
