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
  heroIndent: number,
) => {
  const content = await homePage.contentWidth();
  // At most 1160px of content, centred, never closer than the size's gutter.
  const gutter = Math.max(smallestGutter, Math.round((content - 1160) / 2));
  const edges = {
    // The wordmark, the first thing in the top bar, starts on the edge.
    topBar: (await box(homePage.topBar.wordmark)).x,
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
  // The hero's words alone are set in from that edge since 2026-12-15 (the
  // user: so they read as a hero, not as a section's first line), by 5.5% of
  // the window between 32 and 96px, and by nothing below 992px.
  expect(Math.round((await box(homePage.hero.heading)).x), "hero").toBe(
    gutter + heroIndent,
  );
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0);
  return { content, gutter };
};

// The hero's photograph fills its band since 2026-12-15, so it reaches both
// edges of the page while the words keep the content column, as a band's
// background does. Until then the right-hand column held the cut-out's
// panel, 15% of that column in from the content's edge.
const heroPhotoEdges = async (homePage: HomePage, content: number) => {
  const photo = await box(homePage.hero.photo);

  return {
    left: Math.round(photo.x),
    right: Math.round(photo.x + photo.width),
    content,
  };
};

// The photograph How I use AI opens on, as it is fitted into the band: how
// much of the frame is on screen across and down (1 is the whole of it),
// which part of it the band keeps, how tall the band is, whether it reaches
// both edges of the page as a band does, and what, if anything, filters the
// picture. It is loaded only when it is reached, so it is scrolled to first
// and the numbers are polled.
const aiPhoto = async (homePage: HomePage) => {
  await homePage.howIUseAI.shot.scrollIntoViewIfNeeded();
  const content = await homePage.contentWidth();
  const framing = await homePage.howIUseAI.framing();
  return {
    cut: framing.cut,
    acrossShown: Math.round(framing.acrossShown * 100) / 100,
    downShown: Math.round(framing.downShown * 100) / 100,
    objectPosition: framing.objectPosition,
    height: Math.round(framing.height),
    spansPage:
      Math.round(framing.left) <= 0 && Math.round(framing.right) >= content,
    filter: framing.filter,
  };
};

test.describe("Layout", () => {
  for (const { width, gutter, heroIndent, why } of [
    {
      width: 1600,
      gutter: 48,
      heroIndent: 88,
      why: "the content stops at 1160px, centred",
    },
    {
      width: 1280,
      gutter: 48,
      heroIndent: 70,
      why: "48px gutters around the centred column",
    },
    {
      width: 1024,
      gutter: 32,
      heroIndent: 56,
      why: "32px gutters on a tablet",
    },
  ]) {
    test(`at ${width}px everything starts on one edge: ${why} @desktop`, async ({
      page,
      homePage,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await homePage.goto();

      const { content } = await expectOneEdge(
        page,
        homePage,
        gutter,
        heroIndent,
      );
      // The words keep that edge; the picture behind them keeps none.
      expect(await heroPhotoEdges(homePage, content)).toEqual({
        left: 0,
        right: content,
        content,
      });
    });
  }

  test("on a phone everything starts 16px from the edge @mobile", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    // No indent on a phone: the words keep the column's own edge there.
    const { content } = await expectOneEdge(page, homePage, 16, 0);
    // The text starts on the left edge; the photograph behind it spans the
    // whole page, as it does at every width.
    expect(await heroPhotoEdges(homePage, content)).toEqual({
      left: 0,
      right: content,
      content,
    });
  });

  test("the headline only shrinks as the window narrows @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const headline = homePage.hero.heading;

    // Either side of each breakpoint, where the size used to jump: the
    // headline grew back to 76px when the photo moved under it at 767px.
    // The picture behind it fills the band at every width, so only the
    // headline is measured here since 2026-12-15.
    let previous = Infinity;
    for (const width of [1400, 1200, 1199, 992, 991, 768, 767, 600, 360]) {
      await page.setViewportSize({ width, height: 900 });
      const font = await headline.evaluate((element) =>
        parseFloat(getComputedStyle(element).fontSize),
      );

      expect(font, `headline at ${width}px`).toBeLessThanOrEqual(previous);
      // Still one line: less than two lines' height.
      expect((await box(headline)).height, `lines at ${width}px`).toBeLessThan(
        font * 2,
      );
      previous = font;
    }
  });

  // The words are centred between the header's foot and the swell at the
  // picture's foot since 2026-12-15 (the user, of this band and the
  // references page's together), and they never reach that swell, which
  // lies inside the band (the hero was a lavender band with the cut-out's
  // panel beside the words, and its wave a strip under the whole hero,
  // until then). The band's two paddings are the bar and the wave plus the
  // same breathing, so the gap above the words and the gap below them are
  // one number: measuring both is what says the centring holds.
  test("centres the hero's words between the header and the wave @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const hero = homePage.hero.root;
    // The words' column is the headline's parent.
    const text = homePage.hero.text;

    for (const width of [1440, 900]) {
      await page.setViewportSize({ width, height: 900 });

      await expect
        .poll(async () => {
          const band = await box(hero);
          const words = await box(text);
          const wave = await box(homePage.wave("photo"));
          const bar = await box(homePage.topBar.strip);
          const above = words.y - (bar.y + bar.height);
          const below = wave.y - (words.y + words.height);
          return {
            width,
            centred: Math.abs(above - below) <= 1,
            // Centred, not pinned under the header as they were until then.
            clearOfTheHeader: above > 40,
            clearOfTheWave: below > 0,
            // The wave is the band's own foot now, not a strip under it.
            wavesFoot: Math.round(
              wave.y + wave.height - (band.y + band.height),
            ),
          };
        })
        .toEqual({
          width,
          centred: true,
          clearOfTheHeader: true,
          clearOfTheWave: true,
          wavesFoot: 0,
        });
    }
  });

  // The button follows the letter's own shape (the user, 2026-12-17): under
  // the note's first word wherever the heading stands beside it, which is
  // every width down to 768px, and centred where the two stack. It sat on
  // the content's right edge below desktops until that day.
  test("the copy-address button starts under the note while the letter has two columns @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const button = homePage.footer.copyButton;

    for (const width of [1280, 1024, 992, 800, 768]) {
      await page.setViewportSize({ width, height: 900 });
      const note = await box(homePage.footer.note);
      expect(Math.round((await box(button)).x), `${width}px`).toBe(
        Math.round(note.x),
      );
    }
  });

  test("on a phone the copy-address button is centred @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();
    const content = await homePage.contentWidth();
    const found = await box(homePage.footer.copyButton);
    // The same room on each side of it, inside the phone's 16px gutters.
    const left = Math.round(found.x - 16);
    const right = Math.round(content - 16 - (found.x + found.width));
    expect(left, `${left} left, ${right} right`).toBe(right);
  });

  // Where the three waves lie: the hero's inside the hero's band, over the
  // foot of its photograph; How I use AI's inside its own band, over the
  // foot of the photograph that opens the section, so the picture runs on
  // behind the swell and the band's colour rises into it; and the footer's
  // across the footer's top, with the heading under it. Two bands end in a
  // straight edge instead: Experience into Skills since 2026-12-13, and How
  // I use AI into Experience since 2026-12-18, when the user had that one
  // removed ("usun fale nad Financial data migration") the morning the
  // section took a wave of its own.
  const waves = async (homePage: HomePage) => {
    const content = await homePage.contentWidth();
    const section = (name: string) =>
      box(homePage.section(name, { exact: true }));
    const wave = async (place: "photo" | "aiPhoto" | "footer") => {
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
    const heroWave = await wave("photo");
    const aiWave = await wave("aiPhoto");
    const footerWave = await wave("footer");
    const aiShot = await box(homePage.howIUseAI.shot);
    return {
      hero: {
        spansPage: heroWave.spansPage,
        height: heroWave.height,
        // Inside the band since 2026-12-15, over the foot of the
        // photograph: its own bottom edge is the band's, and How I test
        // starts there. It was a strip of the hero's colour under the
        // whole hero until then.
        atTheBandsFoot: Math.round(heroWave.bottom - (hero.y + hero.height)),
        sectionUnder: Math.round(first.y - heroWave.bottom),
      },
      aiPhoto: {
        spansPage: aiWave.spansPage,
        height: aiWave.height,
        // Inside the section's band, over the foot of the photograph it
        // opens on: the swell's own bottom edge is the picture's, and the
        // rows stand under it on the band's colour. Until 2026-12-18 the
        // section's wave lay under the whole band instead, into Experience.
        atThePhotosFoot: Math.round(aiWave.bottom - (aiShot.y + aiShot.height)),
      },
      // How I use AI's band ends in a straight edge since 2026-12-18, when
      // the user had the wave over Experience removed: the two bands meet
      // edge to edge, as Experience and the band above it did before.
      experienceUnderAi: Math.round(experience.y - (ai.y + ai.height)),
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

  test("the three waves lie at their photographs' feet and over the footer across the page, 64px tall, with a section's 40px where a block on the page's colour or the footer's heading meets one, two sections' room over the footer, and a straight edge where How I use AI and Experience end @desktop", async ({
    homePage,
  }) => {
    await homePage.goto();

    await expect
      .poll(() => waves(homePage))
      .toEqual({
        hero: {
          spansPage: true,
          height: 64,
          atTheBandsFoot: 0,
          sectionUnder: 0,
        },
        aiPhoto: {
          spansPage: true,
          height: 64,
          atThePhotosFoot: 0,
        },
        experienceUnderAi: 0,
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

  test("on a phone the three waves are 24px tall, with a section's 24px where a block on the page's colour or the footer's heading meets one, two sections' room over the footer, and a straight edge where How I use AI and Experience end @mobile", async ({
    homePage,
  }) => {
    await homePage.goto();

    await expect
      .poll(() => waves(homePage))
      .toEqual({
        hero: {
          spansPage: true,
          height: 24,
          atTheBandsFoot: 0,
          sectionUnder: 0,
        },
        aiPhoto: {
          spansPage: true,
          height: 24,
          atThePhotosFoot: 0,
        },
        experienceUnderAi: 0,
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

  // The photograph spans the page as a band does, and since 2026-12-18 it
  // is How I use AI's own opening band rather than a strip the frame's own
  // shape: the band has a height of its own, clamp(420px, 34vw, 560px) and
  // 400px up to a tablet, so a big screen is no longer given a picture a
  // thousand pixels tall (the user that morning, after it had been left
  // uncapped the evening before). The band is wider than the frame at every
  // desktop width, so the whole width of it is on screen and the crop is
  // vertical: object-position takes a quarter off the top, the wall over
  // the screens, and the rest off the bottom, the keyboard, which is why
  // the share on screen is a half between 1236 and 1647px, where 34vw
  // rules, and more where the clamp holds the band at 420 or 400px. A crop
  // from the sides stays forbidden whatever frame comes next: the
  // right-hand third is the man at the desk, and it would take his head off
  // the page (the user, 2026-12-15), so acrossShown is 1 at every width.
  // The colours are the photograph's own: a duotone in the page's two
  // colours was built and dropped that day, so nothing filters it.
  test("the photograph opening How I use AI spans the page, keeps its whole width and takes the band's own height @desktop", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    for (const [width, height, downShown] of [
      [1600, 544, 0.5],
      [1280, 435, 0.5],
      [1024, 420, 0.6],
      [768, 400, 0.76],
    ]) {
      await page.setViewportSize({ width, height: 900 });

      await expect
        .poll(() => aiPhoto(homePage), { message: `at ${width}px` })
        .toEqual({
          cut: expect.stringMatching(/desk-wide/),
          acrossShown: 1,
          downShown,
          objectPosition: "50% 25%",
          height,
          spansPage: true,
          filter: "none",
        });
    }
  });

  // A phone takes a smaller copy of the same frame, 860x587, for weight
  // alone, and the band takes the frame's own shape there, so the whole
  // picture is on screen and nothing is cut from either side: the rule from
  // 2026-12-15 holds at every width, the man at the desk being in the
  // right-hand third. A band of a fixed height was narrower than the frame
  // on a phone and so cropped the sides instead of the top: 360px took 26%
  // of the width at 390px, through his head. The height is the width by the
  // frame's own proportions, which is what both shares being 1 says; the
  // narrowest width is here because that is where the words come closest to
  // filling the band, and a band the words force taller would crop the
  // sides again.
  test("on a phone the whole frame is on screen, in a cut of its own @mobile", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();

    for (const [width, height] of [
      [412, 281],
      [390, 266],
      [320, 218],
    ]) {
      await page.setViewportSize({ width, height: 800 });

      await expect
        .poll(() => aiPhoto(homePage), { message: `at ${width}px` })
        .toEqual({
          cut: expect.stringMatching(/desk-phone/),
          acrossShown: 1,
          downShown: 1,
          objectPosition: "50% 25%",
          height,
          spansPage: true,
          filter: "none",
        });
    }
  });
});
