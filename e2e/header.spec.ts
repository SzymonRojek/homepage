import type { Locator, Page } from "@playwright/test";
import { test, expect, inView, pauseClock } from "./fixtures";
import {
  WHITE,
  TRANSPARENT,
  INK_MUTED,
  NIGHT,
  OLIVE,
  FOOTER,
  WASABI,
} from "./data/colours";

const address = "sz.rojek@proton.me";

// The veil over the hero's photograph, in the footer's plum: light where
// the fall carries the words (from 992px), flat where they cross the whole
// band (below it). Both numbers come from the measurement on the built
// page, not from the eye; see .claude/rules/page-design.md.
const VEIL_LIGHT = "rgba(48, 35, 43, 0.45)";
const VEIL_FLAT = "rgba(48, 35, 43, 0.63)";

test.describe("Header and footer", () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test("shows name, title and page title @smoke", async ({
    page,
    homePage,
  }) => {
    await expect(page).toHaveTitle(/Szymon Rojek/);
    // The tagline is the h1. It starts with the name and title for screen
    // readers and search engines; on screen the top bar shows the name.
    const headline = homePage.hero.heading;
    await expect(headline).toHaveAccessibleName(
      "Szymon Rojek, Test Engineer: I don’t stop at green",
    );
    const brand = homePage.topBar.wordmark;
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
    // 2026-11-29). Wasabi since 2026-12-15, when the band became a dark
    // photograph: the light theme's olive is 2.97:1 on Plum Noir.
    const eyebrow = homePage.hero.eyebrow;
    await expect(eyebrow).toBeVisible();
    await expect(eyebrow).toHaveCSS("text-transform", "uppercase");
    await expect(eyebrow).toHaveCSS("color", WASABI);
    expect((await eyebrow.boundingBox())!.y).toBeLessThan(
      (await headline.boundingBox())!.y,
    );
  });

  test("tells recruiters at a glance where I am, with no roles line", async ({
    homePage,
  }) => {
    const header = homePage.hero.root;

    // "Open to" over "Data QA and Test Automation roles" stood under the bio
    // until 2026-11-30, when the user had the block taken off the hero.
    await expect(header.getByRole("term")).toHaveCount(0);
    await expect(header.getByRole("definition")).toHaveCount(0);
    await expect(header.getByText(/Test Automation roles/)).toHaveCount(0);
    // Where I am and that I would move, back in the hero on 2026-11-10 after
    // a review found the page said it nowhere a reader could see.
    await expect(homePage.hero.location).toBeVisible();
    // Those two facts and no more: no right-to-work claim on the page, and
    // no day I can start (it closed the line until 2026-11-30).
    await expect(header.getByText(/right to work/i)).toHaveCount(0);
    await expect(header.getByText(/available from/i)).toHaveCount(0);
    await expect(homePage.hero.bio).toBeVisible();
    await expect(header.getByRole("list", { name: "Key skills" })).toHaveCount(
      0,
    );
  });

  test("has contact links in the top bar and the footer", async ({
    page,
    homePage,
  }) => {
    // The hero has no link and no button at all: contact lives in the top
    // bar and the footer, and the link down to the recommendations that
    // stood under the location line was removed on 2026-11-30.
    const hero = homePage.hero.root;
    await expect(hero.getByRole("link")).toHaveCount(0);
    await expect(hero.getByRole("button")).toHaveCount(0);
    // Up to 991px (phones, an upright tablet) "Let’s talk" sits in the menu.
    // eslint-disable-next-line playwright/no-conditional-in-test -- one test covers both projects: up to tabletVerticalMax the link is behind the menu button
    if (page.viewportSize()!.width <= 991) {
      await homePage.topBar.menuButton.click();
    }
    // The bar's button is a way to the contact card, not the contact
    // itself; the footer holds the address.
    await expect(homePage.topBar.contactLink).toHaveAttribute(
      "href",
      "#contact",
    );
    await expect(homePage.footer.copyButton).toBeVisible();
    await expect(homePage.footer.socialLink("LinkedIn")).toHaveAttribute(
      "href",
      /linkedin\.com\/in\//,
    );
  });

  // "This site" and References both left the homepage on 2026-12-13, for
  // the strategy hub and for /references/, so four sections stand between
  // the hero and the footer.
  test("shows the main sections in recruiter order", async ({ homePage }) => {
    await expect(homePage.main.getByRole("heading", { level: 2 })).toHaveText([
      "How I test",
      "How I use AI",
      "Experience",
      "Skills & learning",
    ]);
    // Names for screen readers, search engines and the top bar's links, not
    // labels on screen: each is clipped to a single pixel, with no number in
    // front ("01 / How I test" until 2026-11-29).
    expect(
      await homePage.main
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
      Array.from({ length: 4 }, () => ({
        width: 1,
        height: 1,
        clip: "inset(50%)",
        number: "none",
      })),
    );
  });

  // The hero opens on a photograph since 2026-12-15 (the user, after the
  // references page, which took one that morning): my own two screens and
  // me at the desk fill the band, a Plum Noir veil lies over its left side,
  // and the words stand on it. The veil is the whole of their contrast,
  // since what is under them is a photograph and not a token: axe reports
  // text over a picture as "needs review" and never as a failure, so these
  // assertions and where the words sit are what hold it.
  test("opens on a photograph, the words over it in white and Wasabi @smoke", async ({
    page,
    homePage,
  }) => {
    const photo = homePage.hero.photo;
    await expect(photo).toBeVisible();
    // The page's largest paint: never lazy, asked for first, and one file
    // at every screen (the cut-out came in two, through srcset).
    await expect(photo).toHaveAttribute("fetchpriority", "high");
    await expect(photo).not.toHaveAttribute("loading", "lazy");
    await expect
      .poll(() =>
        photo.evaluate((image) => (image as HTMLImageElement).currentSrc),
      )
      .toMatch(/me-main-hero-[^/]*\.webp$/);
    // It fills the band rather than standing in a column of its own.
    expect(await photo.boundingBox()).toEqual(
      await homePage.hero.band.boundingBox(),
    );
    // White words on the veil, with the accent in Wasabi: on a dark block
    // it is Wasabi in both themes, since the light theme's olive is 2.97:1
    // on Plum Noir. The location line is white too since 2026-12-15, when
    // the words were set in from the column: it had been the dark block's
    // muted colour, which over a photograph has no fixed background to be
    // measured against, and at its new place it crossed the desk at 4.1:1.
    await expect(homePage.hero.heading).toHaveCSS("color", WHITE);
    await expect(homePage.hero.bio).toHaveCSS("color", WHITE);
    await expect(homePage.hero.eyebrow).toHaveCSS("color", WASABI);
    await expect(homePage.hero.location).toHaveCSS("color", WHITE);
    const green = homePage.hero.heading.getByText("green", { exact: true });
    await expect(green).toHaveCSS("background-color", WASABI);
    await expect(green).toHaveCSS("color", NIGHT);
    // The faint table grid went with the light band it was laid on: under a
    // photograph it is noise. The veil is what the band draws now, and the
    // colour under the picture is Plum Noir, so the white words are never
    // drawn on a bare page while it loads.
    await expect(homePage.hero.band).toHaveCSS("background-image", "none");
    await expect(homePage.hero.band).toHaveCSS("background-color", FOOTER);
    // The veil is over the picture, in the same plum. What holds at every
    // width is that it is there and is that colour; how heavy it is, and
    // what lies on it, change with the width and are the test below.
    await expect
      .poll(() => homePage.hero.veilWeight())
      .toMatch(/^rgba\(48, 35, 43, 0\.\d+\)$/);
    // The band ends in the wave it always ended in, but from inside the
    // band now, so the picture runs on behind the swell: its strip carries
    // no colour of its own.
    await expect(homePage.wave("photo")).toBeVisible();
    await expect(homePage.wave("photo")).toHaveCSS(
      "background-color",
      TRANSPARENT,
    );
    // The cut-out portrait on its plum panel, with the two circles behind
    // it, went with the change: one picture of me on the first screen, not
    // two. The slider between the colour photo and the duotone, and its
    // captions, went long before. The cut-out was named by my name alone,
    // and `exact` is what tells it from the photograph above, whose own alt
    // begins with the same name: a role name matches a substring by default.
    await expect(
      page.getByRole("img", { name: "Szymon Rojek", exact: true }),
    ).toHaveCount(0);
    await expect(page.getByRole("slider")).toHaveCount(0);
    await expect(page.getByText(/100% tester|who also codes/)).toHaveCount(0);
  });

  // The veil is light with one wide fall across it from 992px, and flat
  // below that (the user, 2026-12-17: "lighter veil with one wide soft
  // fall", after a flat one cost 0.63 over every pixel of the frame). The
  // fall lives where the words do: from 992px they are set in and reach at
  // most 57% across the band, so the rest of the picture can stay near its
  // own light; below it they cross the whole band, and the wordmark is
  // alone over the bar, where he asked for no cover once the hamburger is
  // there. The weights are measured on the built page glyph by glyph, so
  // what this holds is that they are the measured ones and that the fall
  // and the strip arrive and go at the width they should.
  test("lights the photograph with one wide fall, and lies flat below 992px @desktop", async ({
    page,
    homePage,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    await expect.poll(() => homePage.hero.veilWeight()).toBe(VEIL_LIGHT);
    // Two layers on it: the fall from the left, and the strip through the
    // bar's own height, since the header's links reach 95% across the band
    // where its own words never pass half way.
    await expect
      .poll(() => homePage.hero.veilLayers())
      .toMatch(/^linear-gradient\(.+\), linear-gradient\(.+\)$/);

    await page.setViewportSize({ width: 768, height: 900 });

    await expect.poll(() => homePage.hero.veilWeight()).toBe(VEIL_FLAT);
    await expect.poll(() => homePage.hero.veilLayers()).toBe("none");
  });

  // A box of the right size can still show nothing: the file has to arrive
  // and be drawn. An empty band is one flat colour, the Plum Noir under the
  // picture; a photograph is hundreds, so this counts the colours in the
  // upper right of the band, where the veil has faded out.
  test("the photograph is drawn on screen, not only laid out", async ({
    page,
    homePage,
  }) => {
    const photo = homePage.hero.photo;
    await expect(photo).toBeVisible();
    await expect
      .poll(() =>
        photo.evaluate((image) => (image as HTMLImageElement).complete),
      )
      .toBe(true);
    const band = (await homePage.hero.band.boundingBox())!;

    const png = (
      await page.screenshot({
        clip: {
          x: band.x + band.width * 0.72,
          y: band.y + band.height * 0.15,
          width: band.width * 0.24,
          height: band.height * 0.3,
        },
      })
    ).toString("base64");
    const colours = await page.evaluate(async (data) => {
      // Decoded from the bytes themselves, never from a data: address: the
      // built page allows no data: images (the policy in prerender.ts), and
      // a test must not be the reason to widen it.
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
      const pixels = context.getImageData(0, 0, image.width, image.height).data;
      const seen = new Set<number>();
      for (let index = 0; index < pixels.length; index += 4) {
        // Quantised to sixteen steps a channel, so the compression's own
        // noise cannot make a flat band look like a picture.
        seen.add(
          ((pixels[index] >> 4) << 8) |
            ((pixels[index + 1] >> 4) << 4) |
            (pixels[index + 2] >> 4),
        );
      }
      return seen.size;
    }, png);

    expect(colours, "colours in the clear part of the band").toBeGreaterThan(
      20,
    );
  });

  // A version that shifted with the mouse was dropped at the user's request.
  test("the photo stays still under the mouse @desktop", async ({
    page,
    homePage,
  }) => {
    const photo = homePage.hero.photo;
    const before = await photo.boundingBox();
    const hero = (await homePage.hero.root.boundingBox())!;

    await page.mouse.move(hero.x + 20, hero.y + hero.height / 2);
    await page.mouse.move(hero.x + 10, hero.y + 20);
    // eslint-disable-next-line playwright/no-wait-for-timeout -- a dwell after the mouse moves: the assertion is that the photo has not moved
    await page.waitForTimeout(400);
    expect(await photo.boundingBox()).toEqual(before);
    await expect(photo).toHaveCSS("transform", "none");
  });

  test("footer is a short letter with email, and LinkedIn below it", async ({
    homePage,
  }) => {
    const footer = homePage.footer.root;

    await expect(homePage.footer.copyButton).toBeVisible();
    await expect(homePage.footer.socialLink("LinkedIn")).toHaveAttribute(
      "href",
      /linkedin\.com\/in\//,
    );
    // The address is shown in the footer now, beside a button that copies
    // it: the mailto: does nothing for a visitor with no mail app, and the
    // address was in the page's HTML either way.
    await expect(homePage.footer.address).toBeVisible();
    await expect(footer).toContainText(
      "Communication matters most to me in a team",
    );
    const heading = homePage.footer.heading;
    await expect(heading).toBeVisible();
    // "users can trust" in the accent, Wasabi, the rest of the line white
    // (since 2026-12-02), once its typing is done; "that" on its line.
    await expect(heading).toHaveCSS("color", WHITE);
    const ending = homePage.footer.ending;
    await expect(ending).not.toHaveAttribute("data-shown");
    await expect(ending).toHaveCSS("color", WASABI);
    // A box with the line's own metrics, so the typing drawn over it sits
    // on its words' baseline: as an inline box it sat 4px higher.
    await expect(ending).toHaveCSS("display", "inline-block");
    const kept = homePage.footer.keptTogether;
    await expect(kept).toHaveCSS("white-space", "nowrap");
  });

  // **The footer's button is filled like “Let’s talk” since 2026-12-16**
  // (the user), so that the page's two buttons were one button in two
  // places. **It is Wasabi in both themes since 2026-12-17** (the user:
  // "przy zmianie mode color ma byc zawsze ten sam th wasabi"), the dark
  // block's own accent with the dark page's ink on it, so on the light page
  // it is no longer the call to action's olive — which is 2.97:1 on the
  // footer's plum and could never have been read there anyway. **And it
  // answers to a press, not to the pointer** (his word on 2026-12-16), so
  // the hover change is gone. Until then it was white with Plum Noir words,
  // turning the muted plum (#574850) with white words under the pointer, as
  // the reference page's footer button is. The squares beside the © line
  // still take that plum as an edge, with a white icon, all of it fading
  // over 0.3 s (2026-11-30).
  test("the footer's button is Wasabi, not the call to action's fill, and holds it under the pointer @desktop", async ({
    homePage,
  }) => {
    const copy = homePage.footer.copyButton;
    const fillOf = (button: Locator) =>
      button.evaluate((element) => getComputedStyle(element).backgroundColor);

    // The two buttons part on the light page, and this is where that is
    // stated: the header's call to action keeps the olive.
    expect(await fillOf(homePage.topBar.contactLink)).toBe(OLIVE);
    expect(await fillOf(copy)).toBe(WASABI);
    await expect(copy).toHaveCSS("color", NIGHT);
    // Its 2px edge is the fill's own, so the button reads as one block.
    await expect(copy).toHaveCSS("border-top-color", WASABI);

    await copy.hover();

    // Nothing of it changes: it was the one button on the page that
    // answered a hover with a colour.
    await expect(copy).toHaveCSS("background-color", WASABI);
    await expect(copy).toHaveCSS("color", NIGHT);
    await expect(copy).toHaveCSS("border-top-color", WASABI);
  });

  test("the footer's squares take the muted plum under the pointer @desktop", async ({
    homePage,
  }) => {
    const squares = [
      homePage.footer.socialLink("GitHub"),
      homePage.footer.socialLink("LinkedIn"),
      homePage.footer.themeSwitch,
    ];

    for (const square of squares) {
      await expect(square).not.toHaveCSS("border-top-color", INK_MUTED);
      await square.hover();
      await expect(square).toHaveCSS("border-top-color", INK_MUTED);
      await expect(square).toHaveCSS("color", WHITE);
    }
  });

  // Chromium only: WebKit cannot be granted clipboard-read, and reading the
  // clipboard back is the whole point. Both the olive pill and the live region
  // can announce a copy that never happened, which is the bug this catches.
  // A click you can feel (the user, 2026-12-03): pressed, the button gives
  // a little at once; let go, it springs back to its own size.
  test("the footer's button gives a little as it is pressed", async ({
    page,
    homePage,
  }) => {
    await homePage.goto();
    const button = homePage.footer.copyButton;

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
    homePage,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await homePage.goto();

    await homePage.footer.copyButton.click();

    // What a screen reader hears; the bar over the button is decorative.
    await expect(homePage.footer.status).toHaveText("Email address copied.");
    // For the eye: a Wasabi bar saying "Copied" rises into the button from
    // its bottom edge, comes to rest over all of it, then leaves through
    // its top (the user's pick, back on 2026-12-03), the address in the
    // button underneath throughout.
    const button = homePage.footer.copyButton;
    // The bar has no words of its own in the page (its "Copied" is drawn
    // by CSS, so the button's text stays the address its name holds) and
    // no role, so it carries a test id.
    const stamp = homePage.footer.copiedStamp;
    const offset = async () => {
      const [over, under] = [
        await stamp.boundingBox(),
        await button.boundingBox(),
      ];
      return Math.round(over!.y - under!.y);
    };
    // At rest its top is on the button's inner edge, inside the 2px border.
    await expect.poll(offset).toBe(2);
    // **Nothing but the words appears** (the user, 2026-12-16): the bar
    // carries the button's own fill, so it covers the address without a
    // colour arriving over it. That fill is Wasabi in both themes since
    // 2026-12-17; it was the light theme's olive between those two days,
    // and Wasabi on the dark ink before them.
    await expect(stamp).toHaveCSS("background-color", WASABI);
    await expect(button).toHaveCSS("background-color", WASABI);
    await expect(button).toHaveCSS("border-top-color", WASABI);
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

  test("decodes into its words as the page opens", async ({
    page,
    homePage,
  }) => {
    const line = homePage.hero.eyebrow;
    await page.clock.install();
    await homePage.goto();

    await expect(async () => {
      await page.clock.runFor(50);
      await expect(line).toHaveAttribute("data-shown", /^.{23}$/, {
        timeout: 100,
      });
    }).toPass();
    // The words stay for screen readers and search engines meanwhile.
    await expect(line).toHaveText(words);
    await page.clock.runFor(1500);
    await expect(line).not.toHaveAttribute("data-shown");
    await expect(line).toHaveCSS("color", WASABI);
  });

  test("shows its words at once with reduced motion", async ({
    page,
    homePage,
  }) => {
    const line = homePage.hero.eyebrow;
    await page.emulateMedia({ reducedMotion: "reduce" });
    // The clock stopped before the page opens, as the line would decode as
    // soon as it is drawn: a decoding that ran against the setting could
    // not end while the check below waits.
    await page.clock.install();
    await pauseClock(page);
    await homePage.goto();

    await page.clock.runFor(300);
    await expect(line).not.toHaveAttribute("data-shown");
    await expect(line).toHaveText(words);
  });
});

// The browser picks the photo's size from srcset: Lighthouse's phone (412px
// wide, 1.75x) needs about 330px of photo and takes the 460px copy; a 3x
// phone and a 2x desktop the 920px one, so they stay sharp.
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
  // Runs the clock 40 ms at a time, shorter than any step stays, until the
  // typing shows `text`.
  const until = (page: Page, ending: Locator, text: string) =>
    expect
      .poll(
        async () => {
          await page.clock.runFor(40);
          return ending.getAttribute("data-shown");
        },
        { intervals: [0] },
      )
      .toBe(text);

  test("types what a tester checks, then what users get", async ({
    page,
    homePage,
  }) => {
    const ending = homePage.footer.ending;
    await page.clock.install();
    await homePage.goto();
    await pauseClock(page);

    // Below the window, it waits as its own words.
    await expect(ending).not.toHaveAttribute("data-shown");
    await ending.scrollIntoViewIfNeeded();
    await inView(ending, 0.98);
    // It is being typed as it comes into view: the first letter at once,
    // the clock still stopped.
    await expect(ending).toHaveAttribute("data-shown", "i");
    await until(page, ending, "is tested");
    // Typed in Wasabi, with the cursor after the letters, over its own
    // words, which turn clear meanwhile.
    await expect
      .poll(() =>
        ending.evaluate((element) => {
          const after = getComputedStyle(element, "::after");
          return {
            colour: after.color,
            cursor: after.borderRightStyle,
            words: getComputedStyle(element).color,
          };
        }),
      )
      .toEqual({
        colour: WASABI,
        cursor: "solid",
        words: TRANSPARENT,
      });
    await until(page, ending, "users can trust");
    // The last letter stays one keystroke (120 ms) before the cursor starts
    // to blink, and the clock is stopped, so it is moved on by hand.
    await page.clock.runFor(140);
    // Typed in full, the cursor blinks once at the end of the line and
    // stays off at the end of it, until the typing goes and the words stay:
    // no fade, no flash back on, and all of it within 5 s.
    await expect(ending).toHaveAttribute("data-idle", "");
    await expect
      .poll(() =>
        ending.evaluate((element) => {
          const after = getComputedStyle(element, "::after");
          return {
            times: after.animationIterationCount,
            stays: after.animationFillMode,
          };
        }),
      )
      .toEqual({ times: "1", stays: "forwards" });
    await page.clock.runFor(1100);
    await expect(ending).not.toHaveAttribute("data-shown");
    await expect(ending).not.toHaveAttribute("data-idle");
    await expect(ending).toHaveCSS("color", WASABI);
  });

  // The visitor coming back to the footer sees it again: each time the
  // words come into view it types, and leaving puts the words
  // back at once (the user, 2026-12-02: played once a visit, it read as
  // broken when he scrolled back down).
  test("plays again each time the footer is reached", async ({
    page,
    homePage,
  }) => {
    const ending = homePage.footer.ending;
    await page.clock.install();
    await homePage.goto();
    await pauseClock(page);
    await ending.scrollIntoViewIfNeeded();
    await inView(ending, 0.98);
    await page.clock.runFor(1000);
    await expect(ending).toHaveAttribute("data-shown");

    // Up the page while it types: the words are back at once.
    await homePage.jumpToY(0);
    await expect(ending).not.toHaveAttribute("data-shown");

    // Back down: typed again from the start.
    await ending.scrollIntoViewIfNeeded();
    await inView(ending, 0.98);
    await expect(ending).toHaveAttribute("data-shown", "i");
  });

  test("shows its words at once with reduced motion", async ({
    page,
    homePage,
  }) => {
    const ending = homePage.footer.ending;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await homePage.goto();
    await pauseClock(page);

    await ending.scrollIntoViewIfNeeded();
    await inView(ending, 0.98);
    // A moment in, when a typing that ran against the setting would be on
    // screen; with the clock stopped it could not end while the check waits.
    await page.clock.runFor(300);
    await expect(ending).not.toHaveAttribute("data-shown");
    await expect(ending).toHaveCSS("color", WASABI);
  });
});
