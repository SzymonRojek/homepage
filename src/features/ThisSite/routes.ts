// The test strategy's pages, each a real HTML file the build writes
// (scripts/prerender.ts), so GitHub Pages serves it as it is and a search
// engine reads it whole: /this-site/<slug>/. A link between them is a plain
// link, a new page load; there is no client-side router.
//
// /this-site/ is a folder now, not a page: the hub that stood there until
// 2026-12-13 is gone, at the user's word, and the top bar's "Test
// strategy" item opens the five pages instead of leading anywhere itself. A visitor
// who types the folder's address, or follows an older link to it, is sent
// on to the first page by public/this-site/index.html, which holds nothing
// of its own. Everything the hub showed is in git history.
const folder = "/this-site/";

export const pagePath = (slug: string) => `${folder}${slug}/`;

// The whole site's addresses and routeFor() moved to src/core/routes.ts on
// 2026-12-13, when /references/ became a page of its own: this file keeps
// what belongs to the strategy alone.

// A page's number as the pages show it: "01" to "05".
export const pageNumber = (index: number) => String(index + 1).padStart(2, "0");
