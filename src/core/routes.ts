import { pagePath } from "../features/ThisSite/routes";
import { processPages } from "../features/ThisSite/pagesData";

// The site's addresses, and which page an address is. Every one of them is a
// real HTML file the build writes (scripts/prerender.ts), so GitHub Pages
// serves it as it is and a search engine reads it whole; a link between
// pages is a plain link, a new page load, and there is no client-side
// router. The homepage, the references, and the test strategy's five pages
// (its hub stood at /this-site/ until 2026-12-13, when the user had it
// removed: see features/ThisSite/routes.ts).
//
// This lived in features/ThisSite/routes.ts until 2026-12-13, when
// /references/ became a page of its own and the strategy's folder was no
// longer the right home for the whole site's routing. That file keeps what
// is the strategy's own: pagePath and pageNumber.

// The nine references, their own page since 2026-12-13 (the user): they were
// the homepage's last section until then, and its h2's id was #references,
// so an old link with that hash still opens the homepage, at the top.
export const referencesPath = "/references/";

export type Route =
  | { page: "home" }
  | { page: "references" }
  // index: the page in processPages.
  | { page: "this-site"; index: number };

// Every address the build writes a page for, the homepage first. The
// sitemap lists the same (pagesData.test.ts checks it).
export const sitePaths = [
  "/",
  referencesPath,
  ...processPages.map(({ slug }) => pagePath(slug)),
];

// Which page an address is. GitHub Pages adds the slash to a folder's
// address itself, and an address it does not know never reaches the app;
// the dev server sends every address here, so anything unknown is the
// homepage.
export const routeFor = (pathname: string): Route => {
  const path = pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");

  if (path === referencesPath) {
    return { page: "references" };
  }

  const index = processPages.findIndex(({ slug }) => pagePath(slug) === path);
  return index === -1 ? { page: "home" } : { page: "this-site", index };
};
