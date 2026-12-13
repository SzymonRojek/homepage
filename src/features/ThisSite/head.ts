import { profile } from "../Homepage/profile";
import { siteUrl } from "../Homepage/structuredData";
import { hub, processPages } from "./pagesData";
import { absolute, type PageHead } from "../../core/head";
import { type Route } from "../../core/routes";
import { pagePath } from "./routes";

// What the build writes into the head of a strategy page in place of the
// homepage's (scripts/prerender.ts). The homepage keeps index.html's own.
// `hub.title` names the strategy in the title after the page's own name; it
// is no longer a page of its own (2026-12-13), so nothing links to it.
export const headFor = (
  route: Extract<Route, { page: "this-site" }>,
): PageHead => {
  const { title, description, slug } = processPages[route.index];
  return {
    title: `${title} | ${hub.title} | ${profile.name}`,
    description,
    url: absolute(pagePath(slug)),
  };
};

// What search engines read about a strategy page (schema.org JSON-LD): a
// web page of the site, by me, and where it sits under the homepage.
export const pageStructuredData = (
  route: Extract<Route, { page: "this-site" }>,
) => {
  const { description, url } = headFor(route);
  const { title: name } = processPages[route.index];
  // The homepage, then the page: the hub stood between them until
  // 2026-12-13, when the user had it removed.
  const trail = [
    { name: profile.name, url: siteUrl },
    { name, url },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name,
        description,
        url,
        inLanguage: "en-GB",
        dateModified: hub.reviewed,
        isPartOf: { "@type": "WebSite", name: profile.name, url: siteUrl },
        author: { "@type": "Person", name: profile.name, url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((item, position) => ({
          "@type": "ListItem",
          position: position + 1,
          name: item.name,
          item: item.url,
        })),
      },
    ],
  } as const;
};
