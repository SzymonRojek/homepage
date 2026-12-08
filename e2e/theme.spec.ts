import { test, expect, themeSwitch } from "./fixtures";

const clickThemeSwitch = async (page: import("@playwright/test").Page) => {
  await themeSwitch(page).click();
};

test.describe("with a light OS theme", () => {
  test.use({ colorScheme: "light" });

  test("starts light, toggles and remembers the choice @smoke", async ({
    page,
  }) => {
    const lightBackground = await test.step("starts light", async () => {
      await page.goto("./");
      await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "false");
      return page
        .locator("body")
        .evaluate((body) => getComputedStyle(body).backgroundColor);
    });

    await test.step("switches to dark", async () => {
      await clickThemeSwitch(page);

      await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator("body")).not.toHaveCSS(
        "background-color",
        lightBackground,
      );
    });

    await test.step("keeps dark after a reload", async () => {
      await page.reload();

      await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    });
  });

  test("the wordmark is two colours in both themes: the first name, then the y's long stroke with the surname", async ({
    page,
  }) => {
    await page.goto("./");
    // The drawing's two shapes, in the order they are drawn: "Szymon", then
    // the long stroke of the y with "Rojek". Shapes have no role, so their
    // colours are read from inside the link.
    const colours = () =>
      page.getByRole("link", { name: /^Szymon Rojek/ }).evaluate((link) => {
        const shapes = Array.from(link.querySelectorAll("path"));
        return shapes.map((shape) => getComputedStyle(shape).fill);
      });
    // Light: the olive (#4D6B14), then the headings' Plum Noir (#1E1218).
    const light = ["rgb(77, 107, 20)", "rgb(30, 18, 24)"];
    // Dark: Wasabi (#D9E436), then the theme's near-white (#F7F4F6).
    const dark = ["rgb(217, 228, 54)", "rgb(247, 244, 246)"];

    await expect.poll(colours).toEqual(light);
    await clickThemeSwitch(page);
    await expect.poll(colours).toEqual(dark);
  });

  test("the hero and every section change their background with the theme, down to the footer", async ({
    page,
  }) => {
    await page.goto("./");
    // The header itself is bare: its band is the block that is coloured.
    const heroBand = () =>
      page
        .getByRole("banner")
        .evaluate(
          (header) =>
            getComputedStyle(header.firstElementChild!).backgroundColor,
        );
    const footer = page.getByRole("contentinfo");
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
    // Plum Noir footer, the one dark block.
    await expect.poll(heroBand).toBe("rgb(237, 230, 234)");
    await expect.poll(backgrounds).toEqual([
      { name: "How I test", color: "rgb(250, 249, 250)" },
      { name: "How I use AI", color: "rgb(234, 240, 194)" },
      { name: "Projects", color: "rgb(250, 249, 250)" },
      { name: "Experience", color: "rgb(237, 230, 234)" },
      { name: "Skills & learning", color: "rgb(250, 249, 250)" },
      { name: "References", color: "rgb(237, 230, 234)" },
    ]);
    const light = await backgrounds();
    await expect(footer).toHaveCSS("background-color", "rgb(30, 18, 24)");

    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    // Read once the page has finished turning dark, not mid-change.
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(34, 22, 29)",
    );
    // Dark: the page is a dark plum (#22161D), its bands one step up
    // (#30232B), How I use AI a plum of its own (#3A2933), and the footer
    // Plum Noir (#1E1218), as in the light theme: the same in both themes
    // again since 2026-12-07, when the dark one was lifted a step (its
    // footer had been #0D080B, near black).
    await expect.poll(heroBand).toBe("rgb(48, 35, 43)");
    await expect.poll(backgrounds).toEqual([
      { name: "How I test", color: "rgb(34, 22, 29)" },
      { name: "How I use AI", color: "rgb(58, 41, 51)" },
      { name: "Projects", color: "rgb(34, 22, 29)" },
      { name: "Experience", color: "rgb(48, 35, 43)" },
      { name: "Skills & learning", color: "rgb(34, 22, 29)" },
      { name: "References", color: "rgb(48, 35, 43)" },
    ]);
    const dark = await backgrounds();
    await expect(footer).toHaveCSS("background-color", "rgb(30, 18, 24)");

    // The user's firm rule, whatever the colours are: no section between
    // the hero and the footer looks the same in both themes.
    light.forEach(({ name, color }, index) => {
      expect(dark[index].color, `${name}`).not.toBe(color);
    });
  });

  test("each wave takes the colours of the two blocks it joins in both themes", async ({
    page,
  }) => {
    await page.goto("./");
    const background = (locator: import("@playwright/test").Locator) =>
      locator.evaluate((element) => getComputedStyle(element).backgroundColor);
    // The strip continues the block over it, and the shape drawn over the
    // strip is the colour of the block under it, rising into it, so the two
    // seem to run into each other along the wave. "band" reads the colour
    // of the block the strip continues, "shape" the colour of the block on
    // the wave's other side.
    // The header itself is bare: its band is the block that is coloured.
    const heroBand = () =>
      page
        .getByRole("banner")
        .evaluate(
          (header) =>
            getComputedStyle(header.firstElementChild!).backgroundColor,
        );
    const waves = [
      {
        // Since 2026-12-02 the hero's strip continues the hero, with its
        // grid, and How I test's colour rises into it.
        wave: page.getByTestId("hero-wave"),
        band: heroBand,
        shape: () =>
          background(
            page.getByRole("region", { name: "How I test", exact: true }),
          ),
      },
      {
        wave: page.getByTestId("ai-wave"),
        band: () =>
          background(
            page.getByRole("region", { name: "How I use AI", exact: true }),
          ),
        // Projects, under it, lies on the page's own colour.
        shape: () => background(page.locator("body")),
      },
      {
        wave: page.getByTestId("experience-wave"),
        band: () =>
          background(
            page.getByRole("region", { name: "Experience", exact: true }),
          ),
        // Skills, under it, lies on the page's own colour as well.
        shape: () => background(page.locator("body")),
      },
      {
        wave: page.getByTestId("footer-wave"),
        band: () =>
          background(
            page.getByRole("region", { name: "References", exact: true }),
          ),
        shape: () => background(page.getByRole("contentinfo")),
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
    const grid =
      "linear-gradient(rgba(30, 18, 24, 0.07) 1px, rgba(0, 0, 0, 0) 1px), linear-gradient(90deg, rgba(30, 18, 24, 0.07) 1px, rgba(0, 0, 0, 0) 1px)";
    // Two layers, the rows' lines and the columns', each laid the same way.
    // The page writes one position and one size, which CSS repeats for every
    // layer. Chromium reported the value once per layer until the build that
    // came with Playwright 1.65, and reports it as written since, so each
    // layer's own value is what is compared, however the browser lists it.
    // The hero's grid is on the banner's first child, the band.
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
      .poll(() => gridOf(page.getByRole("banner"), true))
      .toEqual({
        backgroundImage: grid,
        backgroundPosition: ["0% 100%", "0% 100%"],
        backgroundSize: cells,
      });
    await expect
      .poll(() => gridOf(page.getByTestId("hero-wave"), false))
      .toEqual({
        backgroundImage: grid,
        backgroundPosition: ["0% 0%", "0% 0%"],
        backgroundSize: cells,
      });
    await expect(page.getByTestId("ai-wave")).toHaveCSS(
      "background-image",
      "none",
    );

    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    // Read once the page has finished turning dark, not mid-change.
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(34, 22, 29)",
    );
    for (const [index, { wave, band, shape }] of waves.entries()) {
      await expect.poll(band).not.toBe(lightBands[index]);
      await expect(wave).toHaveCSS("background-color", await band());
      await expect(wave).toHaveCSS("color", await shape());
    }
  });
});

test.describe("with a dark OS theme", () => {
  test.use({ colorScheme: "dark" });

  test("starts dark when nothing is saved", async ({ page }) => {
    await page.goto("./");

    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
  });

  test("a saved light choice wins over the OS theme", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("dark", "false"));
    await page.goto("./");

    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "false");
  });
});

test.describe("on reload with a saved dark choice", () => {
  test.use({ colorScheme: "light" });

  test("never paints a light background", async ({ page }) => {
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

    await page.goto("./");
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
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

  test("follows it until the visitor chooses", async ({ page }) => {
    await page.goto("./");
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "false");

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");

    await page.emulateMedia({ colorScheme: "light" });
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "false");

    const saved = await page.evaluate(() => localStorage.getItem("dark"));
    expect(saved).toBeNull();
  });

  test("is followed again once the visitor switches back to it", async ({
    page,
  }) => {
    await page.goto("./");
    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    // Back to the OS theme (light): the choice is dropped, not pinned.
    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "false");
    expect(await page.evaluate(() => localStorage.getItem("dark"))).toBeNull();

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
  });

  test("is ignored after the visitor chooses", async ({ page }) => {
    await page.goto("./");
    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");

    await page.emulateMedia({ colorScheme: "light" });

    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
  });
});

// The theme switch opens the new theme as a circle from itself (since
// 2026-12-02), where the browser has view transitions. The page's
// animations are frozen for a moment, through Chrome's own tools, so the
// circle can be caught growing.
test("opens the new theme as a circle from the switch @chromium", async ({
  page,
}) => {
  await page.goto("./");
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Animation.enable");
  await cdp.send("Animation.setPlaybackRate", { playbackRate: 0 });

  await themeSwitch(page).click();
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
  await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(34, 22, 29)",
  );
});
