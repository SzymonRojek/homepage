import { githubProfileUrl } from "./Portfolio/githubUserName";
import { profile } from "./profile";
import {
  automationSkills,
  programmingSkills,
  testTypes,
  testingSkills,
} from "./skillsData";

export const siteUrl = "https://szymonrojek.com/";

// What search engines read about the page (schema.org JSON-LD): WebSite gives
// the name Google shows for the site, ProfilePage says the page is about one
// person. Built from the page's own content, so the two never disagree; the
// build writes it into the <head> (scripts/prerender.ts).
export const structuredData = () =>
  ({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: profile.name, url: siteUrl },
      {
        "@type": "ProfilePage",
        url: siteUrl,
        mainEntity: {
          "@type": "Person",
          name: profile.name,
          jobTitle: profile.title,
          // The bio word for word as the hero shows it, so the structured
          // data never claims anything a visitor can't read on the page.
          // The non-breaking hyphen that keeps "full-stack" whole on a
          // phone becomes a plain one here: a reader matching the ordinary
          // spelling should find it.
          description: profile.bio.replace(/\u2011/g, "-"),
          url: siteUrl,
          image: `${siteUrl}szymon-rojek.jpg`,
          homeLocation: { "@type": "Place", name: profile.basedIn },
          knowsAbout: [
            ...testingSkills,
            ...automationSkills,
            ...programmingSkills,
            // On the page each tag says what kind of thing it is in
            // brackets ("Functional (test type)") under a "Test scope &
            // types" label. Here every term has to stand alone, so the
            // bracket goes, a tag that names two things is split into
            // them, and each carries the noun: "Functional testing",
            // "System testing", "End-to-end testing", "Regression
            // testing", "Confirmation testing".
            ...testTypes.flatMap((type) =>
              type
                .replace(/\s*\(.*\)$/, "")
                .split(/\s*(?:\/|&)\s*/)
                .map(
                  (term) => `${term[0].toUpperCase()}${term.slice(1)} testing`,
                ),
            ),
          ],
          sameAs: [profile.linkedinUrl, githubProfileUrl],
        },
      },
    ],
  }) as const;

// JSON for a <script> tag: an escaped "<" can't close the tag early.
export const structuredDataJson = (data: unknown = structuredData()) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
