import { expect, test } from "./fixtures";

// Addresses in the <head> point at the live site; the tests fetch the same
// files from the local build.
const localPath = (url: string) => new URL(url).pathname;

test.describe("search engines and link previews @desktop", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("the head describes the page in British English @smoke", async ({
    page,
    homePage,
  }) => {
    await expect(page).toHaveTitle(
      "Szymon Rojek | Test Engineer — Data QA, ETL & Data Migration Testing",
    );
    await expect(homePage.head.html).toHaveAttribute("lang", "en-GB");
    await expect(homePage.head.canonical).toHaveAttribute(
      "href",
      "https://szymonrojek.com/",
    );

    const description = await homePage.head.metaContent('name="description"');
    // Google cuts longer descriptions off in its results.
    expect(description?.length).toBeLessThanOrEqual(160);
    expect(await homePage.head.metaContent('property="og:description"')).toBe(
      description,
    );
    // The card's title is the only one a preview reads: there is no
    // twitter:title, so X and LinkedIn both fall back to og:title. Tie it to
    // the page's own title, as og:description is tied to the description.
    await expect(homePage.head.meta('property="og:title"')).toHaveAttribute(
      "content",
      await page.title(),
    );
    // The card's alt text says what the card shows: the name and the
    // tagline, as in the hero, with no job title (the hero carries none).
    // Since 2026-12-15 the card is the hero itself, a photograph of the
    // desk with the words over it, so the alt says so.
    await expect(homePage.head.meta('property="og:image:alt"')).toHaveAttribute(
      "content",
      "Szymon Rojek: “I don’t stop at green”, over a photograph of Szymon at his desk",
    );
    expect(await homePage.head.metaContent('property="og:locale"')).toBe(
      "en_GB",
    );
    expect(await homePage.head.metaContent('property="og:site_name"')).toBe(
      "Szymon Rojek",
    );
    // LinkedIn's Post Inspector reads the author from here.
    expect(await homePage.head.metaContent('name="author"')).toBe(
      "Szymon Rojek",
    );
  });

  test("the share image exists at the size the head declares", async ({
    page,
    homePage,
  }) => {
    const image = await homePage.head.metaContent('property="og:image"');
    const width = Number(
      await homePage.head.metaContent('property="og:image:width"'),
    );
    const height = Number(
      await homePage.head.metaContent('property="og:image:height"'),
    );

    const size = await page.evaluate(async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return [img.naturalWidth, img.naturalHeight];
    }, localPath(image!));

    // Twice the 1200×630 that LinkedIn and X show as a large preview, so
    // it stays sharp on high-resolution screens and after LinkedIn's own
    // compression (the 1200×630 card looked blurred there, 2026-11-30).
    expect(size).toEqual([2400, 1260]);
    expect([width, height]).toEqual(size);
    expect(await homePage.head.metaContent('name="twitter:card"')).toBe(
      "summary_large_image",
    );
  });

  test("the structured data names me and links my profiles", async ({
    homePage,
    request,
  }) => {
    const json = await homePage.head.structuredData.textContent();
    const graph: { "@type": string; mainEntity?: Record<string, unknown> }[] =
      JSON.parse(json!)["@graph"];

    expect(graph.map((item) => item["@type"])).toEqual([
      "WebSite",
      "ProfilePage",
    ]);
    const person = graph[1].mainEntity!;
    expect(person).toMatchObject({
      "@type": "Person",
      name: "Szymon Rojek",
      jobTitle: "Test Engineer",
      sameAs: [
        "https://www.linkedin.com/in/szymon--rojek/",
        "https://github.com/SzymonRojek",
      ],
    });

    // A skills array alone says what he knows, never what he does; the
    // sentence is what an AI tool quotes back.
    expect(person.description).toContain(
      "financial data migrations and ETL pipelines with SQL",
    );

    const photo = await request.get(localPath(person.image as string));
    expect(photo.ok()).toBe(true);
    expect(photo.headers()["content-type"]).toBe("image/jpeg");
  });

  test("robots.txt points to the sitemap, which lists the page", async ({
    request,
  }) => {
    const robots = await request.get("/robots.txt");
    expect(await robots.text()).toContain(
      "Sitemap: https://szymonrojek.com/sitemap.xml",
    );

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBe(true);
    const listed = await sitemap.text();
    // Every page the build writes; a unit test checks the file against
    // sitePaths itself (src/core/routes.test.ts).
    for (const path of ["/", "/references/", "/this-site/risks/"]) {
      expect(listed).toContain(`<loc>https://szymonrojek.com${path}</loc>`);
    }
  });

  // IndexNow tells Bing a page changed instead of waiting for its crawler,
  // which last reached the site on 2026-10-14. The key is public by design:
  // it only proves the domain is mine, and the file's name has to be the key.
  test("the IndexNow key file is served under its own key", async ({
    request,
  }) => {
    const key = "57e9c3c3c9e7413dadd6c79df1368733";

    const keyFile = await request.get(`/${key}.txt`);
    expect(keyFile.ok()).toBe(true);
    expect(keyFile.headers()["content-type"]).toContain("text/plain");
    expect((await keyFile.text()).trim()).toBe(key);
  });
});
