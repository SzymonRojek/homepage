import { test, expect, inView, pauseClock } from "./fixtures";

const address = "sz.rojek@proton.me";

test.describe("Header and footer", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
  });

  test("shows name, title and page title @smoke", async ({ page }) => {
    await expect(page).toHaveTitle(/Szymon Rojek/);
    // The tagline is the h1. It starts with the name and title for screen
    // readers and search engines; on screen the top bar shows the name.
    const headline = page.getByRole("heading", { level: 1 });
    await expect(headline).toHaveAccessibleName(
      "Szymon Rojek, Test Engineer: I don’t stop at green",
    );
    const brand = page.getByRole("link", { name: /^Szymon Rojek/ });
    await expect(brand).toBeVisible();
    // Only the name, with no job title, and the link itself carries it: on
    // screen the wordmark is a drawing, "Szymon" over "Rojek" with the long
    // stroke of the y running down into the R, so the link holds no words
    // for a screen reader to read a second time.
    await expect(brand).toHaveAccessibleName("Szymon Rojek");
    await expect(brand).toHaveText("");
    // Two lines, not one, and neither stretched nor squeezed: the drawing
    // is 3964 by 1898 in its file, about 2.1 times as wide as it is tall, and
    // the link is exactly its size.
    await expect
      .poll(async () => {
        const { width, height } = (await brand.boundingBox())!;
        return Math.round((width / height) * 10) / 10;
      })
      .toBe(2.1);
    await expect(headline).toBeVisible();
    // Over the headline, the job and the field in small spaced capitals in
    // the accent (back on 2026-12-01; a title line stood there until
    // 2026-11-29).
    const eyebrow = page
      .getByRole("banner")
      .getByText("Test Engineer · Data QA", { exact: true });
    await expect(eyebrow).toBeVisible();
    await expect(eyebrow).toHaveCSS("text-transform", "uppercase");
    await expect(eyebrow).toHaveCSS("color", "rgb(77, 107, 20)");
    expect((await eyebrow.boundingBox())!.y).toBeLessThan(
      (await headline.boundingBox())!.y,
    );
  });

  test("tells recruiters at a glance where I am, with no roles line", async ({
    page,
  }) => {
    const header = page.getByRole("banner");

    // "Open to" over "Data QA and Test Automation roles" stood under the bio
    // until 2026-11-30, when the user had the block taken off the hero.
    await expect(header.getByRole("term")).toHaveCount(0);
    await expect(header.getByRole("definition")).toHaveCount(0);
    await expect(header.getByText(/Test Automation roles/)).toHaveCount(0);
    // Where I am and that I would move, back in the hero on 2026-11-10 after
    // a review found the page said it nowhere a reader could see.
    await expect(
      header.getByText("Based in Hove, UK · Open to relocation", {
        exact: true,
      }),
    ).toBeVisible();
    // Those two facts and no more: no right-to-work claim on the page, and
    // no day I can start (it closed the line until 2026-11-30).
    await expect(header.getByText(/right to work/i)).toHaveCount(0);
    await expect(header.getByText(/available from/i)).toHaveCount(0);
    await expect(
      header.getByText(/^Four years validating financial data/),
    ).toBeVisible();
    await expect(header.getByRole("list", { name: "Key skills" })).toHaveCount(
      0,
    );
  });

  test("has contact links in the top bar and the footer", async ({ page }) => {
    // The hero has no link and no button at all: contact lives in the top
    // bar and the footer, and the link down to the recommendations that
    // stood under the location line was removed on 2026-11-30.
    const hero = page.getByRole("banner");
    await expect(hero.getByRole("link")).toHaveCount(0);
    await expect(hero.getByRole("button")).toHaveCount(0);
    // Up to 991px (phones, an upright tablet) "Let’s talk" sits in the menu.
    // eslint-disable-next-line playwright/no-conditional-in-test -- one test covers both projects: up to tabletVerticalMax the link is behind the menu button
    if (page.viewportSize()!.width <= 991) {
      await page.getByRole("button", { name: "Menu" }).click();
    }
    // The bar's button is a way to the contact card, not the contact
    // itself; the footer holds the address.
    await expect(
      page.getByRole("link", { name: "Let’s talk", exact: true }),
    ).toHaveAttribute("href", "#contact");
    await expect(
      page.getByRole("contentinfo").getByRole("button", {
        name: `Copy my email address, ${address}`,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("contentinfo").getByRole("link", {
        name: "LinkedIn (opens in a new tab)",
        exact: true,
      }),
    ).toHaveAttribute("href", /linkedin\.com\/in\//);
  });

  test("shows the main sections in recruiter order", async ({ page }) => {
    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }),
    ).toHaveText([
      "How I test",
      "How I use AI",
      "Projects",
      "Experience",
      "Skills & learning",
      "References",
    ]);
    // Names for screen readers, search engines and the top bar's links, not
    // labels on screen: each is clipped to a single pixel, with no number in
    // front ("01 / How I test" until 2026-11-29).
    expect(
      await page
        .getByRole("main")
        .getByRole("heading", { level: 2 })
        .evaluateAll((headings) =>
          headings.map((heading) => {
            const { width, height } = heading.getBoundingClientRect();
            return {
              width,
              height,
              clip: getComputedStyle(heading).clipPath,
              number: getComputedStyle(heading, "::before").content,
            };
          }),
        ),
    ).toEqual(
      Array.from({ length: 6 }, () => ({
        width: 1,
        height: 1,
        clip: "inset(50%)",
        number: "none",
      })),
    );
  });

  test("the photo is one still image in its own colours on a rounded plum panel, its head above the panel, two circles behind it, with no slider or captions", async ({
    page,
  }) => {
    const photo = page.getByRole("banner").getByRole("img", {
      name: "Szymon Rojek",
    });
    await expect(photo).toBeVisible();
    // In its own colours: the duotone filter went with the dark hero on
    // 2026-11-29.
    await expect(photo).toHaveCSS("filter", "none");
    // The photo's parent is its frame. The panel is drawn behind the photo
    // (::before), the muted plum (#574850) with the cards' 24px corners,
    // from 22% of the frame down; the frame clips the photo to the panel's
    // sides and its rounded bottom corners and leaves the top open, so the
    // head rises above the panel, as on the Pinterest Palette 2026 page
    // (2026-11-30).
    const panel = photo.locator("..");
    await expect(panel).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(panel).toHaveCSS(
      "clip-path",
      "inset(0px round 0px 0px 24px 24px)",
    );
    const drawnPanel = () =>
      panel.evaluate((frame) => {
        const before = getComputedStyle(frame, "::before");
        const box = frame.getBoundingClientRect();
        return {
          colour: before.backgroundColor,
          corners: before.borderTopLeftRadius,
          // Where the panel starts, as a share of the frame's height.
          startsAt: Math.round((parseFloat(before.top) / box.height) * 100),
          reachesTheBottom: parseFloat(before.bottom) === 0,
          // The photo fills the frame from its top, so the head stands
          // above the panel's top edge.
          photoFromTheTop: Math.round(
            frame.querySelector("img")!.getBoundingClientRect().top - box.top,
          ),
        };
      });
    await expect.poll(drawnPanel).toEqual({
      colour: "rgb(87, 72, 80)",
      corners: "24px",
      startsAt: 22,
      reachesTheBottom: true,
      photoFromTheTop: 0,
    });
    // Behind the panel, in the same frame, two filled circles in the accent
    // (#4D6B14): a large one over the panel's top-right corner and a small
    // one at its left edge. Decoration, so hidden from screen readers;
    // each hangs out past the panel's edge. The panel stands in from the
    // photo's column, whose right edge is the content's, so the large one
    // ends inside the content and never runs into the window's edge (the
    // user saw it cut there on 2026-11-30).
    const circles = () =>
      panel.locator("..").evaluate((stage) => {
        // The panel is the child that holds the photo; the rest are circles.
        const photoPanel = stage.querySelector("img")!.parentElement!;
        const edges = photoPanel.getBoundingClientRect();
        // The photo's column, the stage's parent.
        const column = stage.parentElement!.getBoundingClientRect();
        return Array.from(stage.children)
          .filter((child) => child !== photoPanel)
          .map((circle) => {
            const style = getComputedStyle(circle);
            const box = circle.getBoundingClientRect();
            return {
              hidden: circle.getAttribute("aria-hidden"),
              colour: style.backgroundColor,
              corners: style.borderTopLeftRadius,
              round: Math.round(box.width) === Math.round(box.height),
              behind: style.zIndex,
              pastTheRight: box.right > edges.right,
              pastTheLeft: box.left < edges.left,
              insideTheColumn: box.right <= column.right,
            };
          });
      });
    await expect.poll(circles).toEqual([
      {
        hidden: "true",
        colour: "rgb(77, 107, 20)",
        corners: "50%",
        round: true,
        behind: "-1",
        pastTheRight: true,
        pastTheLeft: false,
        insideTheColumn: true,
      },
      {
        hidden: "true",
        colour: "rgb(77, 107, 20)",
        corners: "50%",
        round: true,
        behind: "-1",
        pastTheRight: false,
        pastTheLeft: true,
        insideTheColumn: true,
      },
    ]);
    await expect(page.getByRole("slider")).toHaveCount(0);
    await expect(page.getByText(/100% tester|who also codes/)).toHaveCount(0);
  });

  // A box of the right size can still show nothing: the cut-out has to
  // arrive and be drawn for the face to appear. So this reads the pixels on
  // screen: an empty frame shows only the panel's plum and, above the panel
  // and in its rounded corners, the hero's band, and the photo covers far
  // more than the rest.
  test("the photo is drawn on screen, not only laid out", async ({ page }) => {
    const photo = page.getByRole("banner").getByRole("img", {
      name: "Szymon Rojek",
    });
    await expect(photo).toBeVisible();
    await expect
      .poll(() =>
        photo.evaluate((image) => (image as HTMLImageElement).complete),
      )
      .toBe(true);
    // The two colours an empty frame would show, read from the page: the
    // panel's, drawn behind the photo, and the hero band's, above the panel.
    const emptyColours = await photo.locator("..").evaluate((frame) => {
      let band: Element | null = frame;
      while (
        band &&
        getComputedStyle(band).backgroundColor === "rgba(0, 0, 0, 0)"
      ) {
        band = band.parentElement;
      }
      return [
        getComputedStyle(frame, "::before").backgroundColor,
        getComputedStyle(band!).backgroundColor,
      ];
    });

    const png = (await photo.screenshot()).toString("base64");
    const photoShare = await page.evaluate(
      async ({ data, empty }) => {
        // Decoded from the bytes themselves, never from a data: address:
        // the built page allows no data: images (the policy in
        // prerender.ts), and a test must not be the reason to widen it.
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
        // A pixel of the photo is one far from both empty colours, in any
        // channel: skin, hair and the jacket all are, by 48 of 255 or more.
        const channels = empty.map((colour) =>
          (colour.match(/\d+/g) ?? []).map(Number),
        );
        const farFrom = (index: number, colour: number[]) =>
          Math.max(
            Math.abs(pixels[index] - colour[0]),
            Math.abs(pixels[index + 1] - colour[1]),
            Math.abs(pixels[index + 2] - colour[2]),
          ) > 48;
        let drawn = 0;
        for (let index = 0; index < pixels.length; index += 4) {
          if (channels.every((colour) => farFrom(index, colour))) drawn++;
        }
        return drawn / (pixels.length / 4);
      },
      { data: png, empty: emptyColours },
    );

    expect(photoShare, "share of the panel the photo covers").toBeGreaterThan(
      0.2,
    );
  });

  // A version that shifted with the mouse was dropped at the user's request.
  test("the photo stays still under the mouse @desktop", async ({ page }) => {
    const photo = page.getByRole("banner").getByRole("img", {
      name: "Szymon Rojek",
    });
    const before = await photo.boundingBox();
    const hero = (await page.getByRole("banner").boundingBox())!;

    await page.mouse.move(hero.x + 20, hero.y + hero.height / 2);
    await page.mouse.move(hero.x + 10, hero.y + 20);
    // eslint-disable-next-line playwright/no-wait-for-timeout -- a dwell after the mouse moves: the assertion is that the photo has not moved
    await page.waitForTimeout(400);
    expect(await photo.boundingBox()).toEqual(before);
    await expect(photo).toHaveCSS("transform", "none");
  });

  test("footer is a short letter with email, and LinkedIn below it", async ({
    page,
  }) => {
    const footer = page.getByRole("contentinfo");

    await expect(
      footer.getByRole("button", {
        name: `Copy my email address, ${address}`,
      }),
    ).toBeVisible();
    await expect(
      footer.getByRole("link", {
        name: "LinkedIn (opens in a new tab)",
        exact: true,
      }),
    ).toHaveAttribute("href", /linkedin\.com\/in\//);
    // The address is shown in the footer now, beside a button that copies
    // it: the mailto: does nothing for a visitor with no mail app, and the
    // address was in the page's HTML either way.
    await expect(
      page.getByRole("contentinfo").getByText("sz.rojek@proton.me"),
    ).toBeVisible();
    await expect(footer).toContainText(
      "Communication matters most to me in a team",
    );
    const heading = footer.getByRole("heading", {
      name: "Let’s ship something that users can trust",
    });
    await expect(heading).toBeVisible();
    // "users can trust" in the accent, Wasabi, the rest of the line white
    // (since 2026-12-02), once its typing is done; "that" on its line.
    await expect(heading).toHaveCSS("color", "rgb(255, 255, 255)");
    const ending = heading.getByText("users can trust", { exact: true });
    await expect(ending).not.toHaveAttribute("data-shown");
    await expect(ending).toHaveCSS("color", "rgb(217, 228, 54)");
    // A box with the line's own metrics, so the typing drawn over it sits
    // on its words' baseline: as an inline box it sat 4px higher.
    await expect(ending).toHaveCSS("display", "inline-block");
    const kept = heading.getByText("that users can trust", { exact: true });
    await expect(kept).toHaveCSS("white-space", "nowrap");
  });

  // The footer's button is the reference page's footer button: white with
  // black words, the muted plum (#574850) with white words under the
  // pointer. The squares beside the © line take the same plum as an edge,
  // with a white icon. All of it fades over 0.3 s (2026-11-30).
  test("the footer's button and squares take the muted plum under the pointer @desktop", async ({
    page,
  }) => {
    const footer = page.getByRole("contentinfo");
    const copy = footer.getByRole("button", {
      name: `Copy my email address, ${address}`,
    });
    const squares = [
      footer.getByRole("link", { name: "GitHub (opens in a new tab)" }),
      footer.getByRole("link", { name: "LinkedIn (opens in a new tab)" }),
      footer.getByRole("button", { name: "Dark mode" }),
    ];

    await expect(copy).toHaveCSS("background-color", "rgb(255, 255, 255)");
    // Plum Noir words on white (brand.onLight): they were white on white
    // for a moment on 2026-11-30, when the palette changed.
    await expect(copy).toHaveCSS("color", "rgb(30, 18, 24)");
    await copy.hover();
    await expect(copy).toHaveCSS("background-color", "rgb(87, 72, 80)");
    await expect(copy).toHaveCSS("border-top-color", "rgb(87, 72, 80)");
    await expect(copy).toHaveCSS("color", "rgb(255, 255, 255)");

    for (const square of squares) {
      await expect(square).not.toHaveCSS("border-top-color", "rgb(87, 72, 80)");
      await square.hover();
      await expect(square).toHaveCSS("border-top-color", "rgb(87, 72, 80)");
      await expect(square).toHaveCSS("color", "rgb(255, 255, 255)");
    }
  });

  // Chromium only: WebKit cannot be granted clipboard-read, and reading the
  // clipboard back is the whole point. Both the olive pill and the live region
  // can announce a copy that never happened, which is the bug this catches.
  // A click you can feel (the user, 2026-12-03): pressed, the button gives
  // a little at once; let go, it springs back to its own size.
  test("the footer's button gives a little as it is pressed", async ({
    page,
  }) => {
    await page.goto("./");
    const button = page
      .getByRole("contentinfo")
      .getByRole("button", { name: `Copy my email address, ${address}` });

    await button.hover();
    await page.mouse.down();
    await expect(button).toHaveCSS(
      "transform",
      "matrix(0.96, 0, 0, 0.96, 0, 0)",
    );
    await page.mouse.up();
    await expect(button).toHaveCSS("transform", "none");
  });

  test("the footer's button really copies the address @chromium", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("./");
    const footer = page.getByRole("contentinfo");

    await footer
      .getByRole("button", { name: `Copy my email address, ${address}` })
      .click();

    // What a screen reader hears; the bar over the button is decorative.
    await expect(footer.getByRole("status")).toHaveText(
      "Email address copied.",
    );
    // For the eye: a Wasabi bar saying "Copied" rises into the button from
    // its bottom edge, comes to rest over all of it, then leaves through
    // its top (the user's pick, back on 2026-12-03), the address in the
    // button underneath throughout.
    const button = footer.getByRole("button", {
      name: `Copy my email address, ${address}`,
    });
    // The bar has no words of its own in the page (its "Copied" is drawn
    // by CSS, so the button's text stays the address its name holds) and
    // no role, so it carries a test id.
    const stamp = button.getByTestId("copied-stamp");
    const offset = async () => {
      const [over, under] = [
        await stamp.boundingBox(),
        await button.boundingBox(),
      ];
      return Math.round(over!.y - under!.y);
    };
    // At rest its top is on the button's inner edge, inside the 2px border.
    await expect.poll(offset).toBe(2);
    await expect(stamp).toHaveCSS("background-color", "rgb(217, 228, 54)");
    await expect
      .poll(() =>
        stamp.evaluate((bar) => getComputedStyle(bar, "::after").content),
      )
      .toContain("Copied");
    await expect(button).toContainText(address);
    await expect(button).not.toHaveAttribute("data-copied");
    // The effect itself. Without this the test passes on a handler that
    // reports success and copies nothing.
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe(address);
  });
});

// The small line over the headline decodes into place as the page opens
// (since 2026-12-02): glyphs drawn over its words for a moment
// (data-shown), the words in the page throughout. The page's clock is run
// by hand, so the moment can be caught.
test.describe("The line over the headline", () => {
  const words = "Test Engineer · Data QA";
  const line = (page: import("@playwright/test").Page) =>
    page.getByRole("banner").getByText(words, { exact: true });

  test("decodes into its words as the page opens", async ({ page }) => {
    await page.clock.install();
    await page.goto("./");

    await expect(async () => {
      await page.clock.runFor(50);
      await expect(line(page)).toHaveAttribute("data-shown", /^.{23}$/, {
        timeout: 100,
      });
    }).toPass();
    // The words stay for screen readers and search engines meanwhile.
    await expect(line(page)).toHaveText(words);
    await page.clock.runFor(1500);
    await expect(line(page)).not.toHaveAttribute("data-shown");
    await expect(line(page)).toHaveCSS("color", "rgb(77, 107, 20)");
  });

  test("shows its words at once with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    // The clock stopped before the page opens, as the line would decode as
    // soon as it is drawn: a decoding that ran against the setting could
    // not end while the check below waits.
    await page.clock.install();
    await pauseClock(page);
    await page.goto("./");

    await page.clock.runFor(300);
    await expect(line(page)).not.toHaveAttribute("data-shown");
    await expect(line(page)).toHaveText(words);
  });
});

// The browser picks the photo's size from srcset: Lighthouse's phone (412px
// wide, 1.75x) needs about 330px of photo and takes the 460px copy; a 3x
// phone and a 2x desktop the 920px one, so they stay sharp.
for (const { screen, viewport, scale, file } of [
  {
    screen: "Lighthouse's phone",
    viewport: { width: 412, height: 823 },
    scale: 1.75,
    file: /szymonRojekCutout460-[^/]*\.webp$/,
  },
  {
    screen: "a 3x phone",
    viewport: { width: 390, height: 844 },
    scale: 3,
    file: /szymonRojekCutout-[^/]*\.webp$/,
  },
  {
    screen: "a 2x desktop",
    viewport: { width: 1440, height: 900 },
    scale: 2,
    file: /szymonRojekCutout-[^/]*\.webp$/,
  },
]) {
  test.describe(`the photo on ${screen}`, () => {
    test.use({ viewport, deviceScaleFactor: scale });

    test("comes in the size the screen needs", async ({ page }) => {
      await page.goto("./");
      const photo = page.getByRole("banner").getByRole("img", {
        name: "Szymon Rojek",
      });
      await expect
        .poll(() =>
          photo.evaluate((image) => (image as HTMLImageElement).currentSrc),
        )
        .toMatch(file);
    });
  });
}

// The footer heading's ending is typed each time the footer is reached
// (since 2026-12-02): "is tested", typed and deleted, then "users can
// trust", all in Wasabi with a cursor after the letters ("works" came first
// until 2026-12-03). It
// starts as the words begin to show, so the line appears being typed (the
// user, 2026-12-03, after a day of letting the line be read for 2 s first).
// The words "users can trust" are in the page
// throughout; the typing is drawn over them (data-shown). The page's clock
// is stopped once the page has loaded and run by hand, so each step can be
// caught and each wait measured to the millisecond.
test.describe("The footer heading's ending", () => {
  const ending = (page: import("@playwright/test").Page) =>
    page
      .getByRole("contentinfo")
      .getByRole("heading", {
        name: "Let’s ship something that users can trust",
      })
      .getByText("users can trust", { exact: true });
  // Runs the clock 40 ms at a time, shorter than any step stays, until the
  // typing shows `text`.
  const until = (page: import("@playwright/test").Page, text: string) =>
    expect
      .poll(
        async () => {
          await page.clock.runFor(40);
          return ending(page).getAttribute("data-shown");
        },
        { intervals: [0] },
      )
      .toBe(text);

  test("types what a tester checks, then what users get", async ({ page }) => {
    await page.clock.install();
    await page.goto("./");
    await pauseClock(page);

    // Below the window, it waits as its own words.
    await expect(ending(page)).not.toHaveAttribute("data-shown");
    await ending(page).scrollIntoViewIfNeeded();
    await inView(ending(page), 0.98);
    // It is being typed as it comes into view: the first letter at once,
    // the clock still stopped.
    await expect(ending(page)).toHaveAttribute("data-shown", "i");
    await until(page, "is tested");
    // Typed in Wasabi, with the cursor after the letters, over its own
    // words, which turn clear meanwhile.
    await expect
      .poll(() =>
        ending(page).evaluate((element) => {
          const after = getComputedStyle(element, "::after");
          return {
            colour: after.color,
            cursor: after.borderRightStyle,
            words: getComputedStyle(element).color,
          };
        }),
      )
      .toEqual({
        colour: "rgb(217, 228, 54)",
        cursor: "solid",
        words: "rgba(0, 0, 0, 0)",
      });
    await until(page, "users can trust");
    // The last letter stays one keystroke (120 ms) before the cursor starts
    // to blink, and the clock is stopped, so it is moved on by hand.
    await page.clock.runFor(140);
    // Typed in full, the cursor blinks once at the end of the line and
    // stays off at the end of it, until the typing goes and the words stay:
    // no fade, no flash back on, and all of it within 5 s.
    await expect(ending(page)).toHaveAttribute("data-idle", "");
    await expect
      .poll(() =>
        ending(page).evaluate((element) => {
          const after = getComputedStyle(element, "::after");
          return {
            times: after.animationIterationCount,
            stays: after.animationFillMode,
          };
        }),
      )
      .toEqual({ times: "1", stays: "forwards" });
    await page.clock.runFor(1100);
    await expect(ending(page)).not.toHaveAttribute("data-shown");
    await expect(ending(page)).not.toHaveAttribute("data-idle");
    await expect(ending(page)).toHaveCSS("color", "rgb(217, 228, 54)");
  });

  // The visitor coming back to the footer sees it again: each time the
  // words come into view it types, and leaving puts the words
  // back at once (the user, 2026-12-02: played once a visit, it read as
  // broken when he scrolled back down).
  test("plays again each time the footer is reached", async ({ page }) => {
    await page.clock.install();
    await page.goto("./");
    await pauseClock(page);
    await ending(page).scrollIntoViewIfNeeded();
    await inView(ending(page), 0.98);
    await page.clock.runFor(1000);
    await expect(ending(page)).toHaveAttribute("data-shown");

    // Up the page while it types: the words are back at once.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(ending(page)).not.toHaveAttribute("data-shown");

    // Back down: typed again from the start.
    await ending(page).scrollIntoViewIfNeeded();
    await inView(ending(page), 0.98);
    await expect(ending(page)).toHaveAttribute("data-shown", "i");
  });

  test("shows its words at once with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("./");
    await pauseClock(page);

    await ending(page).scrollIntoViewIfNeeded();
    await inView(ending(page), 0.98);
    // A moment in, when a typing that ran against the setting would be on
    // screen; with the clock stopped it could not end while the check waits.
    await page.clock.runFor(300);
    await expect(ending(page)).not.toHaveAttribute("data-shown");
    await expect(ending(page)).toHaveCSS("color", "rgb(217, 228, 54)");
  });
});
