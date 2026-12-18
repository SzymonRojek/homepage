import { test, expect } from "./fixtures";
import type { HomePage } from "./pages/HomePage";
import {
  FOOTER,
  PAGE,
  TRANSPARENT,
  SURFACE,
  WHITE,
  WASABI_MIST,
  WASABI,
  NIGHT,
  NIGHT_BAND,
  NIGHT_AI,
} from "./data/colours";

test.describe("with a light OS theme", () => {
  test.use({ colorScheme: "light" });

  test("starts light, toggles and remembers the choice @smoke", async ({
    page,
    homePage,
  }) => {
    const lightBackground = await test.step("starts light", async () => {
      await homePage.goto();
      await expect(homePage.footer.themeSwitch).toHaveAttribute(
        "aria-pressed",
        "false",
      );
      return homePage.body.evaluate(
        (body) => getComputedStyle(body).backgroundColor,
      );
    });

    await test.step("switches to dark", async () => {
      await homePage.footer.themeSwitch.click();

      await expect(homePage.footer.themeSwitch).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      await expect(homePage.body).not.toHaveCSS(
        "background-color",
        lightBackground,
      );
    });

    await test.step("keeps dark after a reload", async () => {
      await page.reload();

      await expect(homePage.footer.themeSwitch).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });
  });

  // **The wordmark's two colours do not change with the theme any more**
  // (2026-12-17): every page of the site opens on a dark block - the
  // homepage's hero and the references page are photographs under a Plum
  // Noir veil, and the strategy pages' band is dark in both themes at the
  // user's word - and the bar has carried no fill since 2026-12-16, so
  // the drawing stands on a dark block wherever it is read. The theme's
  // own pair (the olive with Plum Noir, Wasabi with the near-white) is
  // still in the stylesheet and shows nowhere; this test is what would
  // catch a page that opened light again with white words on it.
  test("the wordmark is two colours on a dark block, the same in both themes", async ({
    homePage,
    thisSitePage,
  }) => {
    await homePage.goto();
    // The drawing's two shapes, in the order they are drawn: "Szymon", then
    // the long stroke of the y with "Rojek". Shapes have no role, so their
    // colours are read from inside the link.
    const colours = (bar: HomePage["topBar"]) =>
      bar.wordmark.evaluate((link) => {
        const shapes = Array.from(link.querySelectorAll("path"));
        return shapes.map((shape) => getComputedStyle(shape).fill);
      });
    // Wasabi (#D9E436), then white: the accent and the words a dark block
    // takes, in both themes.
    const onDark = [WASABI, WHITE];

    await expect.poll(() => colours(homePage.topBar)).toEqual(onDark);

    // Scrolling leaves them as they are: the bar used to fill a step down
    // the page and come back filled on the way up, and that is where the
    // themes' own colours were read, until 2026-12-16, when it became part
    // of the page and stopped answering the scroll.
    await homePage.scrollInSteps(700);
    await homePage.scrollInSteps(-120);
    await expect.poll(() => colours(homePage.topBar)).toEqual(onDark);

    // And a strategy page, where the band under the bar is no photograph
    // but is dark all the same, reads the same pair in either theme.
    await thisSitePage.goto("/this-site/risks/");

    await expect.poll(() => colours(thisSitePage.topBar)).toEqual(onDark);
    await thisSitePage.footer.themeSwitch.click();
    await expect.poll(() => colours(thisSitePage.topBar)).toEqual(onDark);
  });

  test("the hero and every section change their background with the theme, down to the footer", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const heroBand = () => homePage.hero.bandColour();
    const footer = homePage.footer.root;
    const backgrounds = () =>
      page.evaluate(() =>
        Array.from(
          document.querySelectorAll("main section[aria-labelledby]"),
          (section) => {
            const heading = document.getElementById(
              section.getAttribute("aria-labelledby")!,
            );
            // The colour behind the section: its own, else the page's.
            const own = getComputedStyle(section).backgroundColor;
            return {
              name: heading?.tagName === "H2" ? heading.textContent : null,
              color:
                own === "rgba(0, 0, 0, 0)"
                  ? getComputedStyle(document.body).backgroundColor
                  : own,
            };
          },
        ).filter(({ name }) => name),
      );

    // Light: the off-white page (#FAF9FA) and the bands take turns around
    // How I use AI on a pale Wasabi (#EAF0C2; Plum Noir until 2026-12-08),
    // all light, down to the dark plum footer. The hero is a photograph
    // since 2026-12-15, so its band holds no colour of the theme's: what it
    // shows under the picture is Plum Noir, in both themes, as the footer
    // is (it was the plum-tinted band, #EDE6EA, until then).
    await expect.poll(heroBand).toBe(FOOTER);
    await expect.poll(backgrounds).toEqual([
      { name: "How I test", color: PAGE },
      { name: "How I use AI", color: WASABI_MIST },
      { name: "Experience", color: SURFACE },
      // The page ends on Skills: References took a page of its own on
      // 2026-12-13.
      { name: "Skills & learning", color: PAGE },
    ]);
    const light = await backgrounds();
    await expect(footer).toHaveCSS("background-color", FOOTER);

    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // Read once the page has finished turning dark, not mid-change.
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    // Dark: the page is a dark plum (#22161D), its bands one step up
    // (#30232B), How I use AI a plum of its own (#3A2933), and the footer
    // the bands' plum in both themes since 2026-12-13: Plum Noir, which it
    // was until then, is 1.04:1 against the dark page, so the wave into the
    // footer could not be seen now that the page ends on its own colour.
    await expect.poll(heroBand).toBe(FOOTER);
    await expect.poll(backgrounds).toEqual([
      { name: "How I test", color: NIGHT },
      { name: "How I use AI", color: NIGHT_AI },
      { name: "Experience", color: NIGHT_BAND },
      { name: "Skills & learning", color: NIGHT },
    ]);
    const dark = await backgrounds();
    // The footer is the one block that does not change with the theme.
    await expect(footer).toHaveCSS("background-color", FOOTER);

    // The user's firm rule, whatever the colours are: no section between
    // the hero and the footer looks the same in both themes.
    light.forEach(({ name, color }, index) => {
      expect(dark[index].color, `${name}`).not.toBe(color);
    });
  });

  test("each wave takes the colours of the two blocks it joins in both themes", async ({
    homePage,
  }) => {
    await homePage.goto();
    const background = (locator: import("@playwright/test").Locator) =>
      locator.evaluate((element) => getComputedStyle(element).backgroundColor);
    // The strip continues the block over it, and the shape drawn over the
    // strip is the colour of the block under it, rising into it, so the two
    // seem to run into each other along the wave. "band" reads the colour
    // of the block the strip continues, "shape" the colour of the block on
    // the wave's other side.
    const waves = [
      // How I use AI had one under its whole band, into Experience, until
      // 2026-12-18, when the user had it removed and the section took one
      // inside its band instead (below, with the hero's); Experience had
      // one into Skills until 2026-12-13. Both bands end in a straight
      // edge now, so the footer's is the one wave left that parts two
      // blocks of its own.
      {
        // The page's own colour dips into the footer since 2026-12-13,
        // References' band having left the homepage with the section.
        wave: homePage.wave("footer"),
        band: () => background(homePage.body),
        shape: () => background(homePage.footer.root),
      },
    ];

    const lightBands: string[] = [];
    for (const { wave, band, shape } of waves) {
      lightBands.push(await band());
      await expect(wave).toHaveCSS("background-color", lightBands.at(-1)!);
      await expect(wave).toHaveCSS("color", await shape());
    }

    // A photograph's own wave lies inside its band, so its strip carries no
    // colour of its own and the picture runs on behind the swell: the
    // hero's since 2026-12-15, with How I test's colour rising into it as
    // it always has, and How I use AI's since 2026-12-18, with that
    // section's own band colour rising into it, which the rows below stand
    // on. Both strips are transparent in both themes, which is why they
    // stand outside the loop above.
    const heroWave = homePage.wave("photo");
    const aiWave = homePage.wave("aiPhoto");
    const howITest = () =>
      background(homePage.section("How I test", { exact: true }));
    const aiBand = () =>
      background(homePage.section("How I use AI", { exact: true }));
    await expect(heroWave).toHaveCSS("background-color", TRANSPARENT);
    await expect(aiWave).toHaveCSS("background-color", TRANSPARENT);
    const lightStory = await howITest();
    const lightAi = await aiBand();
    await expect(heroWave).toHaveCSS("color", lightStory);
    await expect(aiWave).toHaveCSS("color", lightAi);

    // No wave on the homepage carries a grid since 2026-12-15: the hero's
    // faint table grid went with the light band it was laid on, and the
    // strategy's pages, whose opening band still wears it, are where it
    // runs on through a wave now (e2e/this-site.spec.ts).
    await expect(heroWave).toHaveCSS("background-image", "none");
    await expect(aiWave).toHaveCSS("background-image", "none");

    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // Read once the page has finished turning dark, not mid-change.
    await expect(homePage.body).toHaveCSS("background-color", NIGHT);
    for (const [index, { wave, band, shape }] of waves.entries()) {
      await expect.poll(band).not.toBe(lightBands[index]);
      await expect(wave).toHaveCSS("background-color", await band());
      await expect(wave).toHaveCSS("color", await shape());
    }
    // The two photographs' strips stay colourless, and the colours rising
    // into them follow the theme as every other wave's does.
    await expect(heroWave).toHaveCSS("background-color", TRANSPARENT);
    await expect(aiWave).toHaveCSS("background-color", TRANSPARENT);
    await expect.poll(howITest).not.toBe(lightStory);
    await expect.poll(aiBand).not.toBe(lightAi);
    await expect(heroWave).toHaveCSS("color", await howITest());
    await expect(aiWave).toHaveCSS("color", await aiBand());
  });
});

test.describe("with a dark OS theme", () => {
  test.use({ colorScheme: "dark" });

  test("starts dark when nothing is saved", async ({ homePage }) => {
    await homePage.goto();

    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("a saved light choice wins over the OS theme", async ({
    page,
    homePage,
  }) => {
    await page.addInitScript(() => localStorage.setItem("dark", "false"));
    await homePage.goto();

    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});

test.describe("on reload with a saved dark choice", () => {
  test.use({ colorScheme: "light" });

  test("never paints a light background", async ({ page, homePage }) => {
    // Record the visible page background on every frame from the first paint.
    await page.addInitScript(() => {
      localStorage.setItem("dark", "true");
      const frames: string[] = [];
      const transparent = "rgba(0, 0, 0, 0)";
      const record = () => {
        const html = document.documentElement;
        const body = document.body;
        const bodyColor = body && getComputedStyle(body).backgroundColor;
        const htmlColor = html && getComputedStyle(html).backgroundColor;
        frames.push(
          bodyColor && bodyColor !== transparent
            ? bodyColor
            : htmlColor && htmlColor !== transparent
              ? htmlColor
              : "rgb(255, 255, 255)",
        );
        requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
      Object.assign(window, { backgroundFrames: frames });
    });
    // Slow the app script down so the time before React renders is visible.
    await page.route("**/assets/*.js", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });

    await homePage.goto();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // eslint-disable-next-line playwright/no-wait-for-timeout -- collects the paint frames over a window, to prove no light flash
    await page.waitForTimeout(500);

    const frames = await page.evaluate(
      () =>
        (window as unknown as { backgroundFrames: string[] }).backgroundFrames,
    );
    const lightFrames = frames.filter((color) => {
      const [red, green, blue] = (color.match(/\d+/g) ?? []).map(Number);
      return red + green + blue > 3 * 128;
    });

    expect(frames.length).toBeGreaterThan(0);
    expect(lightFrames).toEqual([]);
  });
});

test.describe("when the OS theme changes while the page is open", () => {
  test.use({ colorScheme: "light" });

  test("follows it until the visitor chooses", async ({ page, homePage }) => {
    await homePage.goto();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.emulateMedia({ colorScheme: "light" });
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "false",
    );

    const saved = await page.evaluate(() => localStorage.getItem("dark"));
    expect(saved).toBeNull();
  });

  test("is followed again once the visitor switches back to it", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    // Back to the OS theme (light): the choice is dropped, not pinned.
    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(await page.evaluate(() => localStorage.getItem("dark"))).toBeNull();

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("is ignored after the visitor chooses", async ({ page, homePage }) => {
    await homePage.goto();
    await homePage.footer.themeSwitch.click();
    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.emulateMedia({ colorScheme: "light" });

    await expect(homePage.footer.themeSwitch).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

// The theme switch opens the new theme as a circle from itself (since
// 2026-12-02), where the browser has view transitions. The page's
// animations are frozen for a moment, through Chrome's own tools, so the
// circle can be caught growing.
test("opens the new theme as a circle from the switch @chromium", async ({
  page,
  homePage,
}) => {
  await homePage.goto();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });

  await homePage.footer.themeSwitch.click();
  // The new page shown through a circle, growing from the switch.
  await expect
    .poll(() =>
      page.evaluate(() =>
        document
          .getAnimations()
          .some(
            (animation) =>
              animation.effect instanceof KeyframeEffect &&
              animation.effect.pseudoElement ===
                "::view-transition-new(root)" &&
              animation.effect
                .getKeyframes()
                .some((frame) =>
                  String(frame.clipPath).startsWith("circle(0px"),
                ),
          ),
      ),
    )
    .toBe(true);

  await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 });
  // And the theme has changed underneath, once the circle has covered it.
  await expect(homePage.footer.themeSwitch).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(homePage.body).toHaveCSS("background-color", NIGHT);
});
