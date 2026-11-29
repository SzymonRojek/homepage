import type { Locator, Page } from "@playwright/test";
import { test, expect } from "./fixtures";

const box = async (locator: Locator) => {
  const found = await locator.boundingBox();
  if (!found) throw new Error("Element has no box");
  return found;
};

// The top bar, the hero and the sections share one content column, so their
// left edges line up at the expected gutter and nothing scrolls sideways.
// The column is centred in the page's own width, which is the window less the
// scrollbar, so everything here is measured from that and not from the
// viewport: the themed scrollbar stays in sight on a desktop and takes 10px.
const expectOneEdge = async (page: Page, smallestGutter: number) => {
  const content = await page.evaluate(
    () => document.documentElement.clientWidth,
  );
  // At most 1160px of content, centred, never closer than the size's gutter.
  const gutter = Math.max(smallestGutter, Math.round((content - 1160) / 2));
  const edges = {
    // The floating pill around the wordmark starts on the edge.
    topBar: (
      await box(page.getByRole("link", { name: /^Szymon Rojek/ }).locator(".."))
    ).x,
    hero: (await box(page.getByRole("heading", { level: 1 }))).x,
    footer: (
      await box(
        page.getByRole("heading", {
          name: "Let’s ship something that doesn’t break",
        }),
      )
    ).x,
    section: (
      await box(
        page.getByText("In the words of the people I’ve worked with", {
          exact: true,
        }),
      )
    ).x,
  };
  for (const [part, x] of Object.entries(edges)) {
    expect(Math.round(x), part).toBe(gutter);
  }
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0);
  return { content, gutter };
};

test.describe("Layout", () => {
  for (const { width, gutter, why } of [
    { width: 1600, gutter: 48, why: "the content stops at 1160px, centred" },
    { width: 1280, gutter: 48, why: "48px gutters around the centred column" },
    { width: 1024, gutter: 32, why: "32px gutters on a tablet" },
  ]) {
    test(`at ${width}px everything starts on one edge: ${why} @desktop`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("./");

      const { content, gutter: edge } = await expectOneEdge(page, gutter);
      // The photo ends on the right edge of the same column.
      const photo = await box(page.getByRole("img", { name: "Szymon Rojek" }));
      expect(Math.round(content - (photo.x + photo.width))).toBe(edge);
    });
  }

  test("on a phone everything starts 16px from the edge @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    const { content, gutter } = await expectOneEdge(page, 16);
    // The text starts on the left edge and the photo ends on the right one.
    const photo = await box(page.getByRole("img", { name: "Szymon Rojek" }));
    expect(Math.round(content - (photo.x + photo.width))).toBe(gutter);
  });

  test("the headline and the photo only shrink as the window narrows @desktop", async ({
    page,
  }) => {
    await page.goto("./");
    const headline = page.getByRole("heading", { level: 1 });
    const photo = page.getByRole("img", { name: "Szymon Rojek" });

    // Either side of each breakpoint, where the sizes used to jump: the
    // headline grew back to 76px when the photo moved under it at 767px.
    let previous = { font: Infinity, photo: Infinity, photoHeight: Infinity };
    for (const width of [1400, 1200, 1199, 992, 991, 768, 767, 600, 360]) {
      await page.setViewportSize({ width, height: 900 });
      const font = await headline.evaluate((element) =>
        parseFloat(getComputedStyle(element).fontSize),
      );
      const { width: photoWidth, height: photoHeight } = await box(photo);

      expect(font, `headline at ${width}px`).toBeLessThanOrEqual(previous.font);
      expect(photoWidth, `photo at ${width}px`).toBeLessThanOrEqual(
        previous.photo,
      );
      expect(photoHeight, `photo's height at ${width}px`).toBeLessThanOrEqual(
        previous.photoHeight,
      );
      // Still one line: less than two lines' height.
      expect((await box(headline)).height, `lines at ${width}px`).toBeLessThan(
        font * 2,
      );
      previous = { font, photo: photoWidth, photoHeight };
    }
  });

  // It used to follow the window alone, shrinking from 1364px while the
  // headline held 80px until 1257px, and fell to 0.84 of the text's height at
  // 768px: small next to the headline. The text is measured from the
  // headline since 2026-11-29, when the job title over it was removed and
  // the photo kept its size (the user's choice): the limits moved with the
  // measure, from 0.95 and 1.3 with that 32px line counted to 1.05 and 1.5
  // without it, which is the same photo beside the same text.
  test("the photo stays about as tall as the text beside it @desktop", async ({
    page,
  }) => {
    await page.goto("./");
    const hero = page.getByRole("banner");
    const photo = hero.getByRole("img", { name: "Szymon Rojek" });

    for (const width of [1440, 1200, 1024, 900, 800, 768]) {
      await page.setViewportSize({ width, height: 900 });
      // From the headline, the hero's first line, to the end of "Open to".
      const top = (await box(hero.getByRole("heading", { level: 1 }))).y;
      const end = await box(hero.getByRole("definition"));
      const ratio = (await box(photo)).height / (end.y + end.height - top);

      expect(ratio, `photo to text at ${width}px`).toBeGreaterThanOrEqual(1.05);
      expect(ratio, `photo to text at ${width}px`).toBeLessThanOrEqual(1.5);
    }
  });

  test("the rings and the bug stay next to the content however wide the window @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    // Each decoration's distance from the content edge beside it: the hero's
    // ring from the photo's right edge, the footer's ring from its heading's
    // left edge, the bug from the How I test steps' right edge.
    const offsets = async () =>
      page.evaluate(() => {
        const rect = (element: Element | null) => {
          if (!element) throw new Error("Element not found");
          return element.getBoundingClientRect();
        };
        const hero = document.querySelector("#top > div");
        const footer = document.querySelector("footer");
        const howITest = document.querySelector(
          '[aria-labelledby="how-i-test"]',
        );
        return {
          heroRing:
            rect(hero).right -
            parseFloat(getComputedStyle(hero!, "::after").right) -
            rect(document.querySelector('img[alt="Szymon Rojek"]')).right,
          footerRing:
            rect(footer).left +
            parseFloat(getComputedStyle(footer!, "::before").left) -
            rect(footer!.querySelector("h2")).left,
          bug:
            rect(howITest!.querySelector(":scope > svg")).right -
            rect(howITest!.querySelector("ol")).right,
        };
      });

    // From the column's full width (1256px) up the content stops growing,
    // and the decorations must stop moving with it.
    await page.setViewportSize({ width: 1280, height: 900 });
    const atColumnWidth = await offsets();
    for (const width of [1600, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const wide = await offsets();
      for (const part of ["heroRing", "footerRing", "bug"] as const) {
        expect(
          Math.abs(wide[part] - atColumnWidth[part]),
          `${part} at ${width}px`,
        ).toBeLessThan(1);
      }
    }
  });

  test("the copy-address button sits on the right below desktops, under the note on desktops @desktop", async ({
    page,
  }) => {
    await page.goto("./");
    const button = page.getByRole("button", {
      name: "Copy my email address, sz.rojek@proton.me",
    });

    for (const { width, gutter } of [
      { width: 1024, gutter: 32 },
      { width: 800, gutter: 32 },
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const content = await page.evaluate(
        () => document.documentElement.clientWidth,
      );
      const found = await box(button);
      expect(Math.round(content - (found.x + found.width)), `${width}px`).toBe(
        gutter,
      );
    }

    // On a desktop it starts under the note, on its left edge.
    await page.setViewportSize({ width: 1280, height: 900 });
    const note = await box(page.getByText(/^Communication matters most to me/));
    expect(Math.round((await box(button)).x)).toBe(Math.round(note.x));
  });

  test("on a phone the copy-address button sits on the right @mobile", async ({
    page,
  }) => {
    await page.goto("./");
    const content = await page.evaluate(
      () => document.documentElement.clientWidth,
    );
    const found = await box(
      page.getByRole("button", {
        name: "Copy my email address, sz.rojek@proton.me",
      }),
    );
    expect(Math.round(content - (found.x + found.width))).toBe(16);
  });

  // Where the four waves lie: the hero's between the hero and the first
  // section; the one that ends "How I use AI" right under its band, with
  // Projects a section's space lower; the one that ends Experience right
  // under its band too, with Skills a section's space lower; and the
  // footer's across the footer's top, with the heading under it.
  const waves = async (page: Page) => {
    const content = await page.evaluate(
      () => document.documentElement.clientWidth,
    );
    const section = (name: string) =>
      box(page.getByRole("region", { name, exact: true }));
    const wave = async (place: string) => {
      const found = await box(page.getByTestId(`${place}-wave`));
      return {
        top: found.y,
        bottom: found.y + found.height,
        height: Math.round(found.height),
        // From the page's left edge to its right, or past them as the
        // bands go.
        spansPage:
          Math.round(found.x) <= 0 &&
          Math.round(found.x + found.width) >= content,
      };
    };
    const hero = await box(page.getByRole("banner"));
    const first = await section("How I test");
    const ai = await section("How I use AI");
    const projects = await section("Projects");
    const experience = await section("Experience");
    const skills = await section("Skills & learning");
    const footer = await box(page.getByRole("contentinfo"));
    const heading = await box(
      page.getByRole("heading", {
        name: "Let’s ship something that doesn’t break",
      }),
    );
    const heroWave = await wave("hero");
    const aiWave = await wave("ai");
    const experienceWave = await wave("experience");
    const footerWave = await wave("footer");
    return {
      hero: {
        spansPage: heroWave.spansPage,
        height: heroWave.height,
        underHero: Math.round(heroWave.top - (hero.y + hero.height)),
        sectionUnder: Math.round(first.y - heroWave.bottom),
      },
      ai: {
        spansPage: aiWave.spansPage,
        height: aiWave.height,
        underItsBand: Math.round(aiWave.top - (ai.y + ai.height)),
        projectsUnder: Math.round(projects.y - aiWave.bottom),
      },
      experience: {
        spansPage: experienceWave.spansPage,
        height: experienceWave.height,
        underItsBand: Math.round(
          experienceWave.top - (experience.y + experience.height),
        ),
        skillsUnder: Math.round(skills.y - experienceWave.bottom),
      },
      footer: {
        spansPage: footerWave.spansPage,
        height: footerWave.height,
        underFootersTop: Math.round(footerWave.top - footer.y),
        headingUnder: Math.round(heading.y - footerWave.bottom),
      },
    };
  };

  test("the waves lie between their blocks across the page, 64px tall, with a section's 40px where a block on the page's colour or the footer's heading meets one @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    await expect
      .poll(() => waves(page))
      .toEqual({
        hero: { spansPage: true, height: 64, underHero: 0, sectionUnder: 0 },
        ai: { spansPage: true, height: 64, underItsBand: 0, projectsUnder: 40 },
        experience: {
          spansPage: true,
          height: 64,
          underItsBand: 0,
          skillsUnder: 40,
        },
        footer: {
          spansPage: true,
          height: 64,
          underFootersTop: 0,
          headingUnder: 40,
        },
      });
  });

  test("on a phone the waves are 24px tall, with a section's 24px where a block on the page's colour or the footer's heading meets one @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    await expect
      .poll(() => waves(page))
      .toEqual({
        hero: { spansPage: true, height: 24, underHero: 0, sectionUnder: 0 },
        ai: { spansPage: true, height: 24, underItsBand: 0, projectsUnder: 24 },
        experience: {
          spansPage: true,
          height: 24,
          underItsBand: 0,
          skillsUnder: 24,
        },
        footer: {
          spansPage: true,
          height: 24,
          underFootersTop: 0,
          headingUnder: 24,
        },
      });
  });

  // The light behind the photo reaches below the hero. The band used to cut
  // it at its bottom edge, half lit: unseen while the dark ended there, and a
  // straight line under the photo once the wave carried the dark on below.
  // So this reads the pixels on screen: the last rows of the hero, from one
  // side of the page to the other, against the plain band at their left end.
  test("the photo and the light behind it melt into the hero before its bottom edge", async ({
    page,
  }) => {
    await page.goto("./");
    const photo = page.getByRole("banner").getByRole("img", {
      name: "Szymon Rojek",
    });
    await expect
      .poll(() =>
        photo.evaluate((image) => (image as HTMLImageElement).complete),
      )
      .toBe(true);
    await page.getByTestId("hero-wave").scrollIntoViewIfNeeded();

    const furthestFromTheBand = async () => {
      const edge = await page.getByRole("banner").evaluate((header) => ({
        // The header itself is bare: its band is the block that is coloured.
        bottom: header.firstElementChild!.getBoundingClientRect().bottom,
        // One pixel short of the page's right edge. On the phone project
        // (2.625 device pixels to one) the page is 1081.5 device pixels
        // wide, so a screenshot of its full width is 1082: the last column
        // lies half outside the page and comes back grey, 117 to 174 off
        // the band, which failed this test on a page with nothing wrong.
        // The photo ends a gutter before the edge, so nothing is left out.
        width: document.documentElement.clientWidth - 1,
      }));
      const png = (
        await page.screenshot({
          clip: {
            x: 0,
            y: Math.floor(edge.bottom) - 3,
            width: edge.width,
            height: 2,
          },
          animations: "disabled",
        })
      ).toString("base64");
      return page.evaluate(async (data) => {
        // Decoded from the bytes themselves, never from a data: address:
        // the built page allows no data: images (the policy in
        // prerender.ts).
        const bytes = Uint8Array.from(atob(data), (character) =>
          character.charCodeAt(0),
        );
        const image = await createImageBitmap(
          new Blob([bytes], { type: "image/png" }),
        );
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext("2d")!;
        context.drawImage(image, 0, 0);
        const pixels = context.getImageData(
          0,
          0,
          image.width,
          image.height,
        ).data;
        // The first pixel is the band on its own, far from the photo.
        let furthest = 0;
        for (let index = 0; index < pixels.length; index += 4) {
          for (let channel = 0; channel < 3; channel++) {
            furthest = Math.max(
              furthest,
              Math.abs(pixels[index + channel] - pixels[channel]),
            );
          }
        }
        return furthest;
      }, png);
    };

    // Of 255 a channel: the cut light stood about 20 off the band, and the
    // faded one is within 2.
    await expect
      .poll(furthestFromTheBand, {
        message: "how far the hero's last rows are from the band's colour",
      })
      .toBeLessThanOrEqual(4);
  });
});
