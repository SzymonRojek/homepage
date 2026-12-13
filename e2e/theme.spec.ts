import { test, expect } from "./fixtures";
import {
  FOOTER,
  PAGE,
  SURFACE,
  WASABI_MIST,
  PLUM_NOIR,
  OLIVE,
  WASABI,
  NIGHT,
  NIGHT_BAND,
  NIGHT_AI,
  NIGHT_TEXT,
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

  test("the wordmark is two colours in both themes: the first name, then the y's long stroke with the surname", async ({
    homePage,
  }) => {
    await homePage.goto();
    // The drawing's two shapes, in the order they are drawn: "Szymon", then
    // the long stroke of the y with "Rojek". Shapes have no role, so their
    // colours are read from inside the link.
    const colours = () =>
      homePage.topBar.wordmark.evaluate((link) => {
        const shapes = Array.from(link.querySelectorAll("path"));
        return shapes.map((shape) => getComputedStyle(shape).fill);
      });
    // Light: the olive (#4D6B14), then the headings' Plum Noir (#1E1218).
    const light = [OLIVE, PLUM_NOIR];
    // Dark: Wasabi (#D9E436), then the theme's near-white (#F7F4F6).
    const dark = [WASABI, NIGHT_TEXT];

    await expect.poll(colours).toEqual(light);
    await homePage.footer.themeSwitch.click();
    await expect.poll(colours).toEqual(dark);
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

    // Light: the plum-tinted hero (#EDE6EA), then the off-white page
    // (#FAF9FA) and the bands take turns around How I use AI on a pale
    // Wasabi (#EAF0C2; Plum Noir until 2026-12-08), all light, down to the
    // dark plum footer, the one dark block.
    await expect.poll(heroBand).toBe(SURFACE);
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
    await expect.poll(heroBand).toBe(NIGHT_BAND);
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
    const heroBand = () => homePage.hero.bandColour();
    const waves = [
      {
        // Since 2026-12-02 the hero's strip continues the hero, with its
        // grid, and How I test's colour rises into it.
        wave: homePage.wave("hero"),
        band: heroBand,
        shape: () =>
          background(homePage.section("How I test", { exact: true })),
      },
      {
        wave: homePage.wave("ai"),
        band: () =>
          background(homePage.section("How I use AI", { exact: true })),
        // Experience's band since 2026-12-13: "This site", on the page's
        // own colour, stood between the two until it moved to /this-site/.
        shape: () =>
          background(homePage.section("Experience", { exact: true })),
      },
      // Experience had a wave into Skills until 2026-12-13, when the user
      // had it removed: its band ends in a straight edge now.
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

    // The hero's grid (since 2026-12-02) runs on through its wave to the
    // wave's edge: the band lays it from its bottom edge and the strip from
    // its top, so a line falls where the two meet and the cells carry on.
    // The other waves carry none.
    // 4% since 2026-12-13: at the 7% it had, the accent line over the hero's
    // headline read 4.34:1 where it crossed a line, under AA (grid.ts).
    const grid =
      "linear-gradient(rgba(30, 18, 24, 0.04) 1px, rgba(0, 0, 0, 0) 1px), linear-gradient(90deg, rgba(30, 18, 24, 0.04) 1px, rgba(0, 0, 0, 0) 1px)";
    // Two layers, the rows' lines and the columns', each laid the same way.
    // The page writes one position and one size, which CSS repeats for every
    // layer. Chromium reported the value once per layer until the build that
    // came with Playwright 1.65, and reports it as written since, so each
    // layer's own value is what is compared, however the browser lists it.
    // The hero's grid is on the hero's first child, the band.
    const gridOf = (
      element: import("@playwright/test").Locator,
      onFirstChild: boolean,
    ) =>
      element.evaluate((node, firstChild) => {
        const style = getComputedStyle(
          firstChild ? node.firstElementChild! : node,
        );
        const perLayer = (list: string) => {
          const values = list.split(/,\s*/);
          return [0, 1].map((layer) => values[layer % values.length]);
        };
        return {
          backgroundImage: style.backgroundImage,
          backgroundPosition: perLayer(style.backgroundPosition),
          backgroundSize: perLayer(style.backgroundSize),
        };
      }, onFirstChild);
    const cells = ["96px 32px", "96px 32px"];
    await expect
      .poll(() => gridOf(homePage.hero.root, true))
      .toEqual({
        backgroundImage: grid,
        backgroundPosition: ["0% 100%", "0% 100%"],
        backgroundSize: cells,
      });
    await expect
      .poll(() => gridOf(homePage.wave("hero"), false))
      .toEqual({
        backgroundImage: grid,
        backgroundPosition: ["0% 0%", "0% 0%"],
        backgroundSize: cells,
      });
    await expect(homePage.wave("ai")).toHaveCSS("background-image", "none");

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
