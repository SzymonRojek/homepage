import { configDefaults, defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { profile } from "./src/features/Homepage/profile.ts";

// The head's text has one source. index.html hand-wrote the page title, the
// site name, the share card's title and its alt text, which is how og:title
// came to claim a job title the page had dropped everywhere else: the audit
// injected exactly that and nothing noticed. The description stays written
// once in index.html, and og:description is copied from it. This runs in dev
// and in the build, so the dev server shows what ships.
const headFromProfile = (): Plugin => ({
  name: "head-from-profile",
  transformIndexHtml: {
    order: "pre",
    handler: (html) => {
      const description = /name="description"\s+content="([^"]*)"/.exec(
        html,
      )?.[1];
      if (!description)
        throw new Error("index.html has no description for og:description");
      const values = {
        "%PAGE_TITLE%": `${profile.name} | ${profile.title} — ${profile.specialism}`,
        "%SITE_NAME%": profile.name,
        "%PAGE_DESCRIPTION%": description,
        // What the card shows: the name and the tagline, as in the hero,
        // which carries no job title (the card lost its "Test Engineer"
        // label with it, on 2026-11-30).
        "%OG_IMAGE_ALT%": `${profile.name}: “${profile.tagline}”, over a photograph of ${profile.name.split(" ")[0]} at his desk`,
      };
      return Object.entries(values).reduce(
        (out, [token, value]) => out.replaceAll(token, value),
        html,
      );
    },
  },
});

export default defineConfig({
  base: "/",
  plugins: [react(), svgr(), headFromProfile()],
  server: { port: 3000 },
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    // The first test in a file renders styled-components cold; under coverage on
    // a slow machine that alone can pass the 5 s default.
    testTimeout: 15000,
    // One jsdom per worker instead of one per file: creating it 40 times was
    // 60% of a local run's tracked time. Tests must leave no global state
    // behind for the next file in the worker; if one starts failing here, that
    // coupling is the bug.
    isolate: false,
    exclude: [...configDefaults.exclude, "e2e/**", ".stryker-tmp/**"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      // Styles and page composition are checked by the Playwright and axe suite.
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/styled.ts",
        // The style-only primitives the Conventions allow to live in index.ts
        // instead of styled.ts. Their branches are style variants, checked by
        // the Playwright and axe suite like the rest of the styles.
        "src/features/Homepage/Section/index.ts",
        "src/features/Homepage/ButtonLink/index.ts",
        "src/index.tsx",
        "src/setupTests.ts",
        "src/**/*.d.ts",
      ],
      reporter: ["text-summary", "html"],
      // Raise these as tests are added; CI fails if coverage drops below them.
      // 90 since 2026-10-17 (it was 80), with coverage at about 98% and branches
      // at 92%: the site shows this gate, and 80% read as the coverage itself.
      // The aggregate must hold, and no single file may fall off a cliff
      // behind it. The per-file floors sit just under today's weakest file
      // (70% branches in Stats, 80% functions in CopyEmail), so an ordinary
      // edit doesn't fail the build while a new file with no tests does.
      thresholds: {
        statements: 90,
        branches: 90,
        functions: 90,
        lines: 90,
        perFile: { statements: 85, branches: 65, functions: 75, lines: 85 },
      },
    },
  },
});
