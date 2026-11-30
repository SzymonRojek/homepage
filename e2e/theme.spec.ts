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

    // Light: the plum-tinted hero (#F1EDF0), then the off-white page
    // (#FAF9FA) and the bands take turns around the one strong band, How I
    // use AI in Plum Noir (#1E1218), down to the Plum Noir footer.
    await expect.poll(heroBand).toBe("rgb(241, 237, 240)");
    await expect.poll(backgrounds).toEqual([
      { name: "How I test", color: "rgb(250, 249, 250)" },
      { name: "How I use AI", color: "rgb(30, 18, 24)" },
      { name: "Projects", color: "rgb(250, 249, 250)" },
      { name: "Experience", color: "rgb(241, 237, 240)" },
      { name: "Skills & learning", color: "rgb(250, 249, 250)" },
      { name: "References", color: "rgb(241, 237, 240)" },
    ]);
    const light = await backgrounds();
    await expect(footer).toHaveCSS("background-color", "rgb(30, 18, 24)");

    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    // Read once the page has finished turning dark, not mid-change.
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(20, 14, 18)",
    );
    // Dark: the page is plum black (#140E12), its bands one step up
    // (#22171E), How I use AI a plum of its own (#2B1C25), and the footer a
    // step under the page (#0D080B): since 2026-11-30 it is no longer the
    // same in both themes.
    await expect.poll(heroBand).toBe("rgb(34, 23, 30)");
    await expect.poll(backgrounds).toEqual([
      { name: "How I test", color: "rgb(20, 14, 18)" },
      { name: "How I use AI", color: "rgb(43, 28, 37)" },
      { name: "Projects", color: "rgb(20, 14, 18)" },
      { name: "Experience", color: "rgb(34, 23, 30)" },
      { name: "Skills & learning", color: "rgb(20, 14, 18)" },
      { name: "References", color: "rgb(34, 23, 30)" },
    ]);
    const dark = await backgrounds();
    await expect(footer).toHaveCSS("background-color", "rgb(13, 8, 11)");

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
    // The strip continues one block and the shape drawn over it is the
    // colour of the other, so the two seem to run into each other along the
    // wave. "band" is the section the strip continues, "shape" reads the
    // colour of the block on the wave's other side.
    const waves = [
      {
        wave: page.getByTestId("hero-wave"),
        band: page.getByRole("region", { name: "How I test", exact: true }),
        // The header itself is bare: its band is the block that is coloured.
        shape: () =>
          page
            .getByRole("banner")
            .evaluate(
              (header) =>
                getComputedStyle(header.firstElementChild!).backgroundColor,
            ),
      },
      {
        wave: page.getByTestId("ai-wave"),
        band: page.getByRole("region", { name: "How I use AI", exact: true }),
        // Projects, under it, lies on the page's own colour.
        shape: () => background(page.locator("body")),
      },
      {
        wave: page.getByTestId("experience-wave"),
        band: page.getByRole("region", { name: "Experience", exact: true }),
        // Skills, under it, lies on the page's own colour as well.
        shape: () => background(page.locator("body")),
      },
      {
        wave: page.getByTestId("footer-wave"),
        band: page.getByRole("region", { name: "References", exact: true }),
        shape: () => background(page.getByRole("contentinfo")),
      },
    ];

    const lightBands: string[] = [];
    for (const { wave, band, shape } of waves) {
      lightBands.push(await background(band));
      await expect(wave).toHaveCSS("background-color", lightBands.at(-1)!);
      await expect(wave).toHaveCSS("color", await shape());
    }

    await clickThemeSwitch(page);
    await expect(themeSwitch(page)).toHaveAttribute("aria-pressed", "true");
    // Read once the page has finished turning dark, not mid-change.
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      "rgb(20, 14, 18)",
    );
    for (const [index, { wave, band, shape }] of waves.entries()) {
      await expect(band).not.toHaveCSS("background-color", lightBands[index]);
      await expect(wave).toHaveCSS("background-color", await background(band));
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
