import type { Locator, Page } from "@playwright/test";

// The document's head, and the <html> element whose language it declares:
// the meta tags a search engine or a link preview reads, the canonical link,
// the structured data, the content security policy and the build's copy's
// own styles. None of these has a role, so they are found by CSS, as the
// suite's rules allow for document nodes.
export class Head {
  // The root element: the page's language, and the theme the app marks it
  // with.
  readonly html: Locator;
  readonly canonical: Locator;
  // The JSON-LD the prerender writes into the head, in the build only.
  readonly structuredData: Locator;
  // GitHub Pages cannot send headers, so the policy travels in a meta tag
  // of the built page (scripts/prerender.ts).
  readonly policyTag: Locator;
  // The build's copy's own styles, which go once the app has the page
  // (usePrerenderCleanup).
  readonly prerenderedStyles: Locator;
  // Every inline script in the document, the head's and those after #root:
  // the policy carries a hash for each.
  readonly inlineScripts: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.html = page.locator("html");
    this.canonical = page.locator('link[rel="canonical"]');
    this.structuredData = page.locator('script[type="application/ld+json"]');
    this.policyTag = page.locator('meta[http-equiv="Content-Security-Policy"]');
    this.prerenderedStyles = page.locator("style[data-prerendered]");
    this.inlineScripts = page.locator("script:not([src])");
  }

  // A meta tag by an attribute selector: 'name="description"',
  // 'property="og:image"'.
  meta(selector: string) {
    return this.page.locator(`meta[${selector}]`);
  }

  metaContent(selector: string) {
    return this.meta(selector).getAttribute("content");
  }

  policy() {
    return this.policyTag.getAttribute("content");
  }
}
