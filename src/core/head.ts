import { siteUrl } from "../features/Homepage/structuredData";

// What a page other than the homepage puts in its <head>, in place of
// index.html's own (scripts/prerender.ts). Each feature builds its own
// (features/References/head.ts, features/ThisSite/head.ts); this is the
// shape they share, and the one way to write an address out in full.

export interface PageHead {
  title: string;
  description: string;
  // The page's own address on the live site, for the canonical link and
  // the share card.
  url: string;
}

export const absolute = (path: string) => new URL(path, siteUrl).href;
