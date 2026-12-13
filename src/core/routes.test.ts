import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { referencesPath, routeFor, sitePaths } from "./routes";
import { pageNumber, pagePath } from "../features/ThisSite/routes";
import { siteUrl } from "../features/Homepage/structuredData";

describe("routeFor", () => {
  it("knows the homepage, the references and each strategy page", () => {
    expect(routeFor("/")).toEqual({ page: "home" });
    expect(routeFor(referencesPath)).toEqual({ page: "references" });
    expect(routeFor("/this-site/risks/")).toEqual({
      page: "this-site",
      index: 0,
    });
    expect(routeFor("/this-site/results/")).toEqual({
      page: "this-site",
      index: 4,
    });
  });

  it("reads an address without its slash, or with index.html, the same", () => {
    expect(routeFor("/this-site/levels")).toEqual({
      page: "this-site",
      index: 1,
    });
    expect(routeFor("/this-site/levels/index.html")).toEqual({
      page: "this-site",
      index: 1,
    });
    expect(routeFor("/references")).toEqual({ page: "references" });
    expect(routeFor("/references/index.html")).toEqual({ page: "references" });
    expect(routeFor("/index.html")).toEqual({ page: "home" });
  });

  // /this-site/ itself is a folder, not a page, since 2026-12-13: the
  // build writes no page for it, and public/this-site/index.html sends a
  // visitor who lands there on to the first page.
  it("takes an address it doesn't know for the homepage", () => {
    expect(routeFor("/this-site/")).toEqual({ page: "home" });
    expect(routeFor("/this-site")).toEqual({ page: "home" });
    expect(routeFor("/this-site/nothing/")).toEqual({ page: "home" });
    expect(routeFor("/elsewhere")).toEqual({ page: "home" });
  });
});

describe("sitePaths", () => {
  it("lists the homepage, the references and the five pages, each once", () => {
    expect(sitePaths).toEqual([
      "/",
      "/references/",
      "/this-site/risks/",
      "/this-site/levels/",
      "/this-site/framework/",
      "/this-site/pipeline/",
      "/this-site/results/",
    ]);
    expect(pagePath("risks")).toBe("/this-site/risks/");
  });

  // Every address the build writes a page for is in the sitemap, and
  // nothing else is: a page added without its line, or a line left behind
  // by one removed, fails here.
  it("are all in the sitemap, and nothing else is", () => {
    const sitemap = readFileSync(resolve("public/sitemap.xml"), "utf8");
    const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, url]) => url,
    );

    expect(listed).toEqual(
      sitePaths.map((path) => new URL(path, siteUrl).href),
    );
  });
});

describe("pageNumber", () => {
  it("counts from 01", () => {
    expect(pageNumber(0)).toBe("01");
    expect(pageNumber(4)).toBe("05");
  });
});
