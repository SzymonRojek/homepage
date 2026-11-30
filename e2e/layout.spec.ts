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
    // The wordmark, the first thing in the top bar, starts on the edge.
    topBar: (await box(page.getByRole("link", { name: /^Szymon Rojek/ }))).x,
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
        // The References cards (the quote above them is centred on wide
        // screens).
        page.getByRole("list", { name: "Recommendations from colleagues" }),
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
// panel stands 15% of that column in from it, so the orange circle that
// hangs past the panel keeps clear of the edge (the user, 2026-11-30; the
// panel ended on the edge itself until then). The column is the panel's
// stage's parent: photo, panel, stage, column. The measures, and what each
// should be, side by side.
const photoEdges = async (page: Page, content: number, edge: number) => {
  const photo = page.getByRole("img", { name: "Szymon Rojek" });
  const column = await box(photo.locator("../../.."));
  const panel = await box(photo);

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
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("./");

      const { content, gutter: edge } = await expectOneEdge(page, gutter);
      const { measured, expected } = await photoEdges(page, content, edge);
      expect(measured).toEqual(expected);
    });
  }

  test("on a phone everything starts 16px from the edge @mobile", async ({
    page,
  }) => {
    await page.goto("./");

    const { content, gutter } = await expectOneEdge(page, 16);
    // The text starts on the left edge and the photo's column ends on the
    // right one, its panel a little in from it.
    const { measured, expected } = await photoEdges(page, content, gutter);
    expect(measured).toEqual(expected);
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
  }) => {
    await page.goto("./");
    const hero = page.getByRole("banner");
    const photo = hero.getByRole("img", { name: "Szymon Rojek" });

    for (const width of [1440, 1200, 1024, 900, 800, 768]) {
      await page.setViewportSize({ width, height: 900 });
      // From the headline, the hero's first line, to the end of the
      // location line, its last.
      const top = (await box(hero.getByRole("heading", { level: 1 }))).y;
      const end = await box(
        hero.getByText("Based in Hove, UK · Open to relocation", {
          exact: true,
        }),
      );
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
  }) => {
    await page.goto("./");
    const hero = page.getByRole("banner");
    // The text column is the headline's parent.
    const text = hero.getByRole("heading", { level: 1 }).locator("..");
    const photo = hero.getByRole("img", { name: "Szymon Rojek" });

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

  test("the bug stays next to the content however wide the window @desktop", async ({
    page,
  }) => {
    await page.goto("./");

    // The bug's distance from the content edge beside it, the right edge of
    // the How I test steps. The rings that hung off the hero's and the
    // footer's corners were measured here too, until they were removed on
    // 2026-11-29.
    const offset = () =>
      page
        .getByRole("region", { name: "How I test", exact: true })
        .evaluate((section) => {
          const bug = section.querySelector(":scope > svg");
          const steps = section.querySelector("ol");
          if (!bug || !steps) throw new Error("Element not found");
          return (
            bug.getBoundingClientRect().right -
            steps.getBoundingClientRect().right
          );
        });

    // From the column's full width (1256px) up the content stops growing,
    // and the bug must stop moving with it.
    await page.setViewportSize({ width: 1280, height: 900 });
    const atColumnWidth = await offset();
    for (const width of [1600, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        Math.abs((await offset()) - atColumnWidth),
        `the bug at ${width}px`,
      ).toBeLessThan(1);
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
});
