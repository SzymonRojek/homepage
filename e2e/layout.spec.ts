import type { Locator, Page } from "@playwright/test";
import { test, expect } from "./fixtures";
import type { HomePage } from "./pages/HomePage";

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
const expectOneEdge = async (
  page: Page,
  homePage: HomePage,
  smallestGutter: number,
) => {
  const content = await homePage.contentWidth();
  // At most 1160px of content, centred, never closer than the size's gutter.
  const gutter = Math.max(smallestGutter, Math.round((content - 1160) / 2));
  const edges = {
    // The wordmark, the first thing in the top bar, starts on the edge.
    topBar: (await box(homePage.topBar.wordmark)).x,
    hero: (await box(homePage.hero.heading)).x,
    footer: (await box(homePage.footer.heading)).x,
    section: (
      await box(
        // Skills' first list, the page's last section since 2026-12-13.
        homePage.skills.list("Testing skills"),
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

// The photo's column ends on the content's right edge, and the photo's
// panel stands 15% of that column in from it, so the large circle that
// hangs past the panel keeps clear of the edge (the user, 2026-11-30; the
// panel ended on the edge itself until then). The column is the panel's
// stage's parent: photo, panel, stage, column. The measures, and what each
// should be, side by side.
const photoEdges = async (
  homePage: HomePage,
  content: number,
  edge: number,
) => {
  const column = await box(homePage.hero.photoColumn);
  const panel = await box(homePage.hero.photo);

  return {
    measured: {
      columnToEdge: Math.round(content - (column.x + column.width)),
      panelInFromColumn: Math.round(
        column.x + column.width - (panel.x + panel.width),
      ),
    },
    expected: {
      columnToEdge: edge,
      panelInFromColumn: Math.round(column.width * 0.15),
    },
  };
};

test.describe("Layout", () => {
  for (const { width, gutter, why } of [
    { width: 1600, gutter: 48, why: "the content stops at 1160px, centred" },
    { width: 1280, gutter: 48, why: "48px gutters around the centred column" },
    { width: 1024, gutter: 32, why: "32px gutters on a tablet" },
  ]) {
    test(`at ${width}px everything starts on one edge: ${why} @desktop`, async ({
      page,
      homePage,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await homePage.goto();

      const { content, gutter: edge } = await expectOneEdge(
        page,
        homePage,
        gutter,
      );
      const { measured, expected } = await photoEdges(homePage, content, edge);
      expect(measured).toEqual(expected);
    });
  }

  test("on a phone everything starts 16px from the edge @mobile", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    const { content, gutter } = await expectOneEdge(page, homePage, 16);
    // The text starts on the left edge and the photo's column ends on the
    // right one, its panel a little in from it.
    const { measured, expected } = await photoEdges(homePage, content, gutter);
    expect(measured).toEqual(expected);
  });

  test("the headline and the photo only shrink as the window narrows @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const headline = homePage.hero.heading;
    const photo = homePage.hero.photo;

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

  // The panel stays a little taller than the text beside it, at every width
  // with two columns: only the headline follows the window, so the text
  // barely shrinks, and the panel (120px and three and a half times the
  // headline's size) shrinks slower than the headline. The text is measured
  // from the headline, the hero's first line, to the end of the location
  // line, its last (the roles under the bio went on 2026-11-30, and the
  // panel came down with them). Worked out from the sizes, not measured:
  // about 1.25 at 1440px if the bio takes three lines of 38px there (1.45
  // with two), and 1.17 to 1.32 from 1200px down to 768px, where it takes
  // three lines of 32px. The limits leave room for the bio to take a line
  // more or less; tighten them after a run.
  test("the photo stays about as tall as the text beside it @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const photo = homePage.hero.photo;

    for (const width of [1440, 1200, 1024, 900, 800, 768]) {
      await page.setViewportSize({ width, height: 900 });
      // From the headline, the hero's first line, to the end of the
      // location line, its last.
      const top = (await box(homePage.hero.heading)).y;
      const end = await box(homePage.hero.location);
      const ratio = (await box(photo)).height / (end.y + end.height - top);

      expect(ratio, `photo to text at ${width}px`).toBeGreaterThanOrEqual(1);
      expect(ratio, `photo to text at ${width}px`).toBeLessThanOrEqual(1.6);
    }
  });

  // Until 2026-11-29 the photo stood on the hero's bottom edge. Now the text
  // and the photo's panel are centred on one line, and the taller of the
  // two sets the hero's height: it starts under the top bar's room and the
  // band's own space, and the same space lies under it.
  test("the hero centres the text and the photo's panel, with the same space under the taller of the two @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const hero = homePage.hero.root;
    // The text column is the headline's parent.
    const text = homePage.hero.text;
    const photo = homePage.hero.photo;

    // The window's width; the space over the hero's content, which is the
    // top bar's height and 40px (144px from 992px, 80px up to it); and the
    // space under it (56px, 40px up to 991px).
    for (const { width, above, under } of [
      { width: 1440, above: 184, under: 56 },
      { width: 900, above: 120, under: 40 },
    ]) {
      await page.setViewportSize({ width, height: 900 });

      await expect
        .poll(async () => {
          const band = await box(hero);
          const words = await box(text);
          const panel = await box(photo);
          const top = Math.min(words.y, panel.y);
          const bottom = Math.max(
            words.y + words.height,
            panel.y + panel.height,
          );
          const wordsMiddle = words.y + words.height / 2;
          const panelMiddle = panel.y + panel.height / 2;
          return {
            width,
            above: Math.round(top - band.y),
            under: Math.round(band.y + band.height - bottom),
            offCentre: Math.round(Math.abs(wordsMiddle - panelMiddle)),
          };
        })
        .toEqual({ width, above, under, offCentre: 0 });
    }
  });

  test("the copy-address button sits on the right below desktops, under the note on desktops @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const button = homePage.footer.copyButton;

    for (const { width, gutter } of [
      { width: 1024, gutter: 32 },
      { width: 800, gutter: 32 },
    ]) {
      await page.setViewportSize({ width, height: 900 });
      const content = await homePage.contentWidth();
      const found = await box(button);
      expect(Math.round(content - (found.x + found.width)), `${width}px`).toBe(
        gutter,
      );
    }

    // On a desktop it starts under the note, on its left edge.
    await page.setViewportSize({ width: 1280, height: 900 });
    const note = await box(homePage.footer.note);
    expect(Math.round((await box(button)).x)).toBe(Math.round(note.x));
  });

  test("on a phone the copy-address button sits on the right @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();
    const content = await homePage.contentWidth();
    const found = await box(homePage.footer.copyButton);
    expect(Math.round(content - (found.x + found.width))).toBe(16);
  });

  // Where the three waves lie: the hero's between the hero and the first
  // section; the one that ends "How I use AI" right under its band, with
  // Experience edge to edge under it; and the footer's across the footer's
  // top, with the heading under it. Experience's own, into Skills, went on
  // 2026-12-13, so three are left and that band ends in a straight edge.
  const waves = async (homePage: HomePage) => {
    const content = await homePage.contentWidth();
    const section = (name: string) =>
      box(homePage.section(name, { exact: true }));
    const wave = async (place: "hero" | "ai" | "footer") => {
      const found = await box(homePage.wave(place));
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
    const hero = await box(homePage.hero.root);
    const first = await section("How I test");
    const ai = await section("How I use AI");
    const experience = await section("Experience");
    const skills = await section("Skills & learning");
    const footer = await box(homePage.footer.root);
    const heading = await box(homePage.footer.heading);
    const heroWave = await wave("hero");
    const aiWave = await wave("ai");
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
        // Experience, a band, meets the wave edge to edge; "This site", on
        // the page's colour, lay a section's space under it until
        // 2026-12-13, when it moved to /this-site/.
        experienceUnder: Math.round(experience.y - aiWave.bottom),
      },
      // Experience's band ends in a straight edge since 2026-12-13, when
      // the user had its wave removed: Skills lies a section's space under
      // the band itself.
      skillsUnderExperience: Math.round(
        skills.y - (experience.y + experience.height),
      ),
      footer: {
        spansPage: footerWave.spansPage,
        height: footerWave.height,
        underFootersTop: Math.round(footerWave.top - footer.y),
        headingUnder: Math.round(heading.y - footerWave.bottom),
        // The room the page leaves over the footer, below its last
        // section: two sections' worth, as on every other page. The
        // References band gave it until 2026-12-13, when the references
        // took a page of their own and Skills' last row of tags stood on
        // the wave.
        roomUnderSkills: Math.round(footer.y - (skills.y + skills.height)),
      },
    };
  };

  test("the three waves lie between their blocks across the page, 64px tall, with a section's 40px where a block on the page's colour or the footer's heading meets one, two sections' room over the footer, and a straight edge where Experience ends @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();

    await expect
      .poll(() => waves(homePage))
      .toEqual({
        hero: { spansPage: true, height: 64, underHero: 0, sectionUnder: 0 },
        ai: {
          spansPage: true,
          height: 64,
          underItsBand: 0,
          experienceUnder: 0,
        },
        skillsUnderExperience: 40,
        footer: {
          spansPage: true,
          height: 64,
          underFootersTop: 0,
          headingUnder: 40,
          roomUnderSkills: 80,
        },
      });
  });

  test("on a phone the three waves are 24px tall, with a section's 24px where a block on the page's colour or the footer's heading meets one, two sections' room over the footer, and a straight edge where Experience ends @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    await expect
      .poll(() => waves(homePage))
      .toEqual({
        hero: { spansPage: true, height: 24, underHero: 0, sectionUnder: 0 },
        ai: {
          spansPage: true,
          height: 24,
          underItsBand: 0,
          experienceUnder: 0,
        },
        skillsUnderExperience: 24,
        footer: {
          spansPage: true,
          height: 24,
          underFootersTop: 0,
          headingUnder: 24,
          roomUnderSkills: 48,
        },
      });
  });
});
