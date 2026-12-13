import { profile } from "../Homepage/profile";
import { siteUrl } from "../Homepage/structuredData";
import { recommendations } from "../Homepage/recommendationsData";
import { absolute, type PageHead } from "../../core/head";
import { referencesPath } from "../../core/routes";

// The page's own title and description, in place of the homepage's. The
// count comes from the list, as the heading's does, so neither can go stale
// when a reference is added.
export const referencesHead = (): PageHead => ({
  title: `References | ${profile.name}`,
  description: `${recommendations.length} references from colleagues, managers and developers ${profile.name} has worked with, in their own words.`,
  url: absolute(referencesPath),
});

// What search engines read about the page (schema.org JSON-LD): a web page
// of the site, by me, sitting right under the homepage.
export const referencesStructuredData = () => {
  const { description, url } = referencesHead();

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "References",
        description,
        url,
        inLanguage: "en-GB",
        isPartOf: { "@type": "WebSite", name: profile.name, url: siteUrl },
        author: { "@type": "Person", name: profile.name, url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: profile.name,
            item: siteUrl,
          },
          { "@type": "ListItem", position: 2, name: "References", item: url },
        ],
      },
    ],
  } as const;
};
