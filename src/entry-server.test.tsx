// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";
import { render, sitePaths } from "./entry-server";
import { themeDark, themeLight } from "./core/App/theme";

// Node, as in the build: no window, document or localStorage. A module that
// reads them on import or while rendering fails here first.
describe("render", () => {
  let page: ReturnType<typeof render>;

  beforeAll(() => {
    page = render();
  });

  it("has no browser to lean on", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it("writes the whole page as HTML", () => {
    expect(page.html).toContain("Szymon Rojek");
    expect(page.html).toContain("I don’t stop at ");
    expect(page.html).toContain("How I test");
    expect(page.html).toContain("ISTQB Certified Tester");
    // The page ends on Skills: the references left it for /references/ on
    // 2026-12-13, as the "This site" section had for the strategy hub.
    expect(page.html).not.toContain("Nine colleagues, ");
    expect(page.html).not.toContain("Nothing ships unless every gate passes");
  });

  it("draws it light, with every case study closed", () => {
    expect(page.css).toContain(
      `background:${themeLight.colors.site.background}`,
    );
    // Experience's band, which the page's white alone would not prove:
    // white is also the text on the dark blocks. It was the hero's band
    // until 2026-12-17, when the opening band became one colour in both
    // themes and so stopped telling them apart - as the dark theme's own
    // bands did the same day, their colour being the footer's and the
    // navigation's in both themes now. How I use AI's band is the dark
    // theme's alone, so it is what proves no dark CSS went out with the
    // light page.
    expect(page.css).toContain(`background:${themeLight.colors.cardBand}`);
    expect(page.css).not.toContain(`background:${themeDark.colors.aiBand}`);
    expect(page.html).toContain('aria-expanded="false"');
    expect(page.html).not.toContain('aria-expanded="true"');
  });

  it("keeps React's image preloads out of #root, for the <head>", () => {
    expect(page.html).not.toMatch(/^<link/);
    expect(page.preloads).toMatch(/^<link rel="preload" as="image"/);
    // The photo, the largest paint, is fetched first.
    expect(page.preloads).toMatch(
      /<link [^>]*me-main-hero[^>]*fetchpriority="high"/i,
    );
  });

  it("brings the structured data for the <head>", () => {
    const { "@graph": graph } = JSON.parse(page.jsonLd);

    expect(graph.map((item: { "@type": string }) => item["@type"])).toEqual([
      "WebSite",
      "ProfilePage",
    ]);
  });

  it("gives only the CSS rules, for a style tag of their own", () => {
    expect(page.css).not.toMatch(/<\/?style/);
    expect(page.css).not.toContain("data-styled");
    expect(page.css).not.toContain("/*!sc*/");
    expect(page.css.length).toBeGreaterThan(1000);
  });
});

// The nine references, a page of their own since 2026-12-13.
describe("render of the references page", () => {
  it("writes all nine in full, with no button to reveal them", () => {
    const page = render("/references/");

    // The heading counts them from the list itself.
    expect(page.html).toContain("Nine colleagues, ");
    // The last of the nine, so all nine are in the HTML for a reader that
    // runs no JavaScript.
    expect(page.html).toContain("Dawid");
    expect(page.html).not.toContain("Show all references");
    // The homepage's header and footer round it, as on a strategy page.
    expect(page.html).toContain('href="/#how-i-test"');
    expect(page.html).toContain('id="contact"');
  });

  it("brings its own head and structured data", () => {
    const page = render("/references/");
    const { "@graph": graph } = JSON.parse(page.jsonLd);

    expect(page.head).toEqual({
      title: "References | Szymon Rojek",
      description: expect.stringContaining("9 references"),
      url: "https://szymonrojek.com/references/",
    });
    expect(graph.map((item: { "@type": string }) => item["@type"])).toEqual([
      "WebPage",
      "BreadcrumbList",
    ]);
  });
});

// The test strategy's pages, each written into an index.html of its own.
describe("render of a strategy page", () => {
  it("is offered for every page, the homepage first", () => {
    expect(sitePaths[0]).toBe("/");
    expect(sitePaths).toContain("/references/");
    expect(sitePaths).toContain("/this-site/pipeline/");
    // The hub at /this-site/ went on 2026-12-13: no page is written for it.
    expect(sitePaths).not.toContain("/this-site/");
  });

  it("writes the page itself, with the homepage's header and footer", () => {
    const page = render("/this-site/pipeline/");

    expect(page.html).toContain("Quality gates");
    expect(page.html).toContain("Entry and exit criteria");
    // The header's links lead back to the homepage's sections.
    expect(page.html).toContain('href="/#how-i-test"');
    expect(page.html).toContain('id="contact"');
    expect(page.html).not.toContain("I don’t stop at ");
  });

  it("brings its own head and structured data", () => {
    const page = render("/this-site/risks/");
    const { "@graph": graph } = JSON.parse(page.jsonLd);

    expect(page.head).toEqual({
      title: "Risk analysis | How this site is tested | Szymon Rojek",
      description: expect.any(String),
      url: "https://szymonrojek.com/this-site/risks/",
    });
    expect(graph.map((item: { "@type": string }) => item["@type"])).toEqual([
      "WebPage",
      "BreadcrumbList",
    ]);
  });

  it("leaves the homepage's head to index.html", () => {
    expect(render("/").head).toBeNull();
  });
});
