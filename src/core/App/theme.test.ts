import { describe, expect, it } from "vitest";
import indexHtml from "../../../index.html?raw";
import { lineAlpha } from "../../features/Homepage/MainHeader/grid";
import { themeDark, themeLight } from "./theme";

type Theme = typeof themeLight;

const themes: [string, Theme][] = [
  ["light", themeLight],
  ["dark", themeDark],
];

describe("index.html first-paint theme", () => {
  const html = indexHtml.toLowerCase();

  it("uses the light theme background before the app loads", () => {
    expect(html).toMatch(
      new RegExp(
        `html \\{\\s*background: ${themeLight.colors.site.background.toLowerCase()};`,
      ),
    );
  });

  it("uses the dark theme background before the app loads", () => {
    expect(html).toMatch(
      new RegExp(
        `html\\[data-theme="dark"\\] \\{\\s*background: ${themeDark.colors.site.background.toLowerCase()};`,
      ),
    );
  });

  // The browser's own toolbar continues the hero, the band right under it.
  it.each(themes)("colours the toolbar as the %s hero", (name, theme) => {
    expect(html).toMatch(
      new RegExp(
        `name="theme-color"\\s+content="${theme.colors.heroBand.toLowerCase()}"\\s+media="\\(prefers-color-scheme: ${name}\\)"`,
      ),
    );
  });

  // Browsers keep a site's icon long after the file changes: the "?v="
  // number on the links makes them fetch it again, so the three icons the
  // page offers carry one number between them, raised together.
  it("links its tab icons with one version number", () => {
    const versions = [
      ...html.matchAll(/rel="icon"[^>]*href="\/[^"?]+\?v=(\d+)"/g),
    ].map(([, version]) => version);

    expect(versions).toHaveLength(3);
    expect(new Set(versions).size).toBe(1);
  });

  // A manifest can't follow the theme, so it takes the light one's colours.
  it("installs with the light hero's and the light page's colours", async () => {
    const { readFileSync } = await import("node:fs");
    const manifest: Record<string, unknown> = JSON.parse(
      readFileSync("public/manifest.json", "utf8"),
    );

    expect(manifest.theme_color).toBe(themeLight.colors.heroBand);
    expect(manifest.background_color).toBe(themeLight.colors.site.background);
  });
});

describe("the How I test and How I use AI bands", () => {
  // The sticky top bar floats over both as the page scrolls, the first
  // section under the hero above all (How I test since 2026-11-27, How I use
  // AI before). Before 2026-10-19 the first band used each theme's own bar
  // colour, so the bar disappeared into it at 1.00:1.
  it.each(themes)("are never the %s theme's top bar colour", (_name, theme) => {
    expect(theme.colors.storyBand).not.toBe(theme.colors.topBar);
    expect(theme.colors.aiBand).not.toBe(theme.colors.topBar);
  });

  it("change with the theme, like every section between hero and footer", () => {
    expect(themeLight.colors.storyBand).not.toBe(themeDark.colors.storyBand);
    expect(themeLight.colors.aiBand).not.toBe(themeDark.colors.aiBand);
  });

  it("differ from each other, where they meet edge to edge", () => {
    expect(themeLight.colors.aiBand).not.toBe(themeLight.colors.storyBand);
    expect(themeDark.colors.aiBand).not.toBe(themeDark.colors.storyBand);
  });

  // Under the hero's band the page alternates: How I test on the page's own
  // colour, How I use AI on the one strong band, then Projects on the page's
  // colour again.
  it.each(themes)("alternate under the %s hero", (_name, theme) => {
    expect(theme.colors.storyBand).toBe(theme.colors.site.background);
    expect(theme.colors.aiBand).not.toBe(theme.colors.site.background);
  });
});

describe("the page's bands", () => {
  const bands = ["heroBand", "storyBand", "aiBand", "cardBand"] as const;

  // The raised top bar floats over every one of them, the hero first.
  it.each(themes)("never take the %s top bar's colour", (_name, theme) => {
    const { colors } = theme;

    expect(bands.filter((band) => colors[band] === colors.topBar)).toEqual([]);
  });

  // The hero and Experience each sit next to a section on the page's
  // colour (How I test, Skills), so each has to step off it to read as a
  // block. References had a band of its own until 2026-12-13.
  it.each(themes)("step off the %s page's colour", (_name, { colors }) => {
    expect(colors.heroBand).not.toBe(colors.site.background);
    expect(colors.cardBand).not.toBe(colors.site.background);
  });

  it.each(themes)("part the %s hero from How I test", (_name, { colors }) => {
    expect(colors.heroBand).not.toBe(colors.storyBand);
  });

  // The page's own colour dips into the footer along a wave since
  // 2026-12-13, on every page of the site: the References band, which used
  // to, went with the references to a page of their own. In the light
  // theme that step is the page's strongest; the dark theme's is in "the
  // footer" below, where the footer parts from the page by standing a
  // shade above it.
  it("parts the light page from the footer the wave rises into", () => {
    const { colors } = themeLight;

    expect(contrast(colors.site.background, colors.brand.dark)).toBeGreaterThan(
      12,
    );
  });

  // Each block of the dark theme has to read as one against its
  // neighbours. Until 2026-12-07 the page and its bands were 1.10:1 apart.
  it("step the dark bands visibly off the dark page", () => {
    const { colors } = themeDark;

    expect(
      contrast(colors.heroBand, colors.site.background),
    ).toBeGreaterThanOrEqual(1.15);
    expect(
      contrast(colors.aiBand, colors.site.background),
    ).toBeGreaterThanOrEqual(1.25);
  });
});

// The opening band of the pages that have one, and the navigation's
// panels: one colour each in both themes, at the user's word on
// 2026-12-17 ("tutaj nie ma znaczenia czy mamy light or dark mode"). The
// homepage and the references page open on a photograph under a Plum Noir
// veil, so after this every page of the site opens dark, and the top bar
// stands bare in white words on all three (TopBar onDark).
describe("the opening band and the navigation's panels", () => {
  it("are the same colour in both themes", () => {
    expect(themeDark.colors.heroBand).toBe(themeLight.colors.heroBand);
    expect(themeDark.colors.brand.panel).toBe(themeLight.colors.brand.panel);
  });

  it.each(themes)("are dark blocks in the %s theme", (_name, { colors }) => {
    for (const block of [colors.heroBand, colors.brand.panel]) {
      expect(contrast(colors.brand.text, block)).toBeGreaterThan(7);
      expect(contrast(colors.brand.accent, block)).toBeGreaterThan(7);
      expect(contrast(colors.brand.muted, block)).toBeGreaterThan(4.5);
    }
  });

  // The panels stand on the dark band, and the block of pages inside the
  // menu panel stands on that: each has to show against the last.
  it("part the panels from the band, and the block of pages from them", () => {
    const { colors } = themeLight;

    expect(contrast(colors.brand.panel, colors.heroBand)).toBeGreaterThan(1.15);
    expect(contrast(colors.brand.dark, colors.brand.panel)).toBeGreaterThan(
      1.15,
    );
  });
});

describe("the footer", () => {
  // One colour in both themes, at the user's word (2026-12-07, 2026-12-13).
  it("is the same colour in both themes", () => {
    expect(themeDark.colors.brand.dark).toBe(themeLight.colors.brand.dark);
  });

  it("is the light page's one dark block", () => {
    const { colors } = themeLight;

    expect(contrast(colors.brand.dark, colors.site.background)).toBeGreaterThan(
      12,
    );
    expect(luminance(colors.brand.dark)).toBeLessThan(
      luminance(colors.site.background),
    );
  });

  // The page's own colour dips into the footer along a wave on every page of
  // the site, so the two have to part. In the dark theme the footer can only
  // part by standing a shade above the page (2026-12-13): Plum Noir, which it
  // was until then, is 1.04:1 against it, and nothing darker reaches 1.15:1
  // without going back to the near-black #0D080B the user had removed.
  it("steps up off the dark page, since it cannot step under it", () => {
    const { colors } = themeDark;

    expect(luminance(colors.brand.dark)).toBeGreaterThan(
      luminance(colors.site.background),
    );
    expect(
      contrast(colors.brand.dark, colors.site.background),
    ).toBeGreaterThanOrEqual(1.15);
    // The raised top bar passes over it and must not vanish into it.
    expect(colors.brand.dark).not.toBe(colors.topBar);
  });

  // White, the muted words and Wasabi all still read on it.
  it.each(themes)(
    "keeps the %s footer's words legible",
    (_name, { colors }) => {
      expect(contrast(colors.brand.text, colors.brand.dark)).toBeGreaterThan(7);
      expect(contrast(colors.brand.muted, colors.brand.dark)).toBeGreaterThan(
        4.5,
      );
      expect(contrast(colors.brand.accent, colors.brand.dark)).toBeGreaterThan(
        7,
      );
    },
  );
});

describe("the two themes", () => {
  // Every key down to the last colour, as "a.b.c".
  const keyPaths = (value: object, prefix = ""): string[] =>
    Object.entries(value).flatMap(([key, child]) =>
      typeof child === "object" && child !== null
        ? keyPaths(child, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    );

  it("have the same shape: no colour set in one and missing in the other", () => {
    expect(keyPaths(themeDark).sort()).toEqual(keyPaths(themeLight).sort());
    expect(keyPaths(themeLight)).toContain("colors.heroBand");
    expect(keyPaths(themeLight)).toContain("colors.brand.pop");
    expect(keyPaths(themeDark)).toContain("colors.dev.large");
    expect(keyPaths(themeDark)).toContain("colors.qa.large");
  });

  it("share the CI terminal, which never changes", () => {
    expect(themeDark.colors.terminal).toEqual(themeLight.colors.terminal);
  });

  // Plum Noir + Wasabi (2026-11-30): on the footer, Plum Noir in both
  // themes, the accent is Wasabi, since the light theme's olive is only
  // 2.97:1 there; on the page, the accent is each theme's own. How I use AI
  // and the featured card are light in the light theme since 2026-12-08, so
  // they take the page's accent.
  it("put Wasabi on the footer of both themes, and the page's accent elsewhere", () => {
    expect(themeLight.colors.brand.accent).toBe(themeDark.colors.brand.accent);
    expect(themeLight.colors.brand.accent).not.toBe(themeLight.colors.primary);
    expect(themeDark.colors.brand.accent).toBe(themeDark.colors.primary);
    for (const { colors } of [themeLight, themeDark]) {
      expect(colors.ai.accent).toBe(colors.primary);
      expect(colors.featured.accent).toBe(colors.primary);
    }
  });

  // The user, 2026-12-08: no dark block among the light theme's sections,
  // only the footer, and the sections still part from one another. How I
  // use AI had been Plum Noir and the featured card too.
  it("keep every light section light, the footer the one dark block", () => {
    const { colors } = themeLight;
    const blocks = [
      colors.storyBand,
      colors.aiBand,
      colors.cardBand,
      colors.featured.background,
    ];

    for (const block of blocks) {
      expect(contrast(colors.textPrimary, block)).toBeGreaterThan(12);
    }
    // The footer: dark, white words on it.
    expect(contrast(colors.brand.text, colors.brand.dark)).toBeGreaterThan(12);
    // Three tones: the page, the plum bands and How I use AI's own.
    expect(
      new Set([colors.site.background, colors.cardBand, colors.aiBand]).size,
    ).toBe(3);
    expect(
      contrast(colors.cardBand, colors.site.background),
    ).toBeGreaterThanOrEqual(1.15);
    expect(
      contrast(colors.aiBand, colors.site.background),
    ).toBeGreaterThanOrEqual(1.1);
  });

  // One accent per theme on the page: the links, the main buttons, the
  // call to action, How I test's numbers and mottos and the marked words are
  // all the same colour.
  it.each(themes)("use one accent on the %s page", (_name, { colors }) => {
    expect(
      new Set([
        colors.primary,
        colors.brand.pop,
        colors.brand.highlight,
        colors.story.accent,
        colors.quoteMark.text,
        colors.qa.accent,
        // A reference card's name and "Read more" since 2026-12-16 (the
        // user: the colour the "Let’s talk" button is filled with).
        colors.quoteCardLink,
      ]).size,
    ).toBe(1);
  });

  // The reference cards, 2026-12-16: the card took the colour the circle in
  // its corner had, and the circle the card's own, so the two swapped
  // places. The card's words answer to the pointer with the page's accent
  // pair, as every link on the page does.
  it.each(themes)(
    "colour a reference card and its circle, %s",
    (_name, theme) => {
      const { colors } = theme;

      expect(colors.quoteCardLink).toBe(colors.primary);
      expect(colors.quoteCardLinkHover).toBe(colors.primaryHover);
      // The circle stays a whisper on the card it is drawn in: decoration,
      // and the source line passes over it (the contrast table below).
      expect(colors.quoteCardMark).not.toBe(colors.quoteCard);
      expect(contrast(colors.quoteCard, colors.quoteCardMark)).toBeLessThan(
        1.3,
      );
      // The card is not the page it stands on: in the light theme a shadow
      // is what parts them, so the colours are close, but not the same.
      expect(colors.quoteCard).not.toBe(colors.site.background);
    },
  );

  // The green light behind the photo went with the duotone portrait.
  it("have no glow left", () => {
    expect(themeLight.colors.brand).not.toHaveProperty("glow");
  });

  // The marked words of a big line are coloured, with no marker behind them.
  it.each(themes)("mark a big line by colour alone, %s", (_name, theme) => {
    const { quoteMark, textPrimary } = theme.colors;

    expect(quoteMark.background).toBe("transparent");
    expect(quoteMark.text).not.toBe(textPrimary);
  });

  it("are flat, with cards rounder than buttons", () => {
    expect(themeLight.boxShadow).toBe("none");
    expect(themeDark.boxShadow).toBe("none");
    expect(parseFloat(themeLight.borderRadius)).toBeGreaterThan(
      parseFloat(themeLight.borderRadiusSmall),
    );
  });
});

describe("the fonts", () => {
  // The families a stack names in quotes.
  const named = (stack: string) =>
    [...stack.matchAll(/"([^"]+)"/g)].map(([, family]) => family);
  // Whether index.html has an @font-face rule for the family.
  const declared = (family: string) =>
    indexHtml.includes(`font-family: "${family}";`);

  it("set the text and the headings in one family, with its fallback", () => {
    expect(named(themeLight.fontBody)).toEqual(["Poppins", "Poppins Fallback"]);
    expect(themeLight.fontDisplay).toBe(themeLight.fontBody);
    expect(themeLight.fontBody).toMatch(/, sans-serif$/);
  });

  // A stack naming a face with no @font-face would fall through to the
  // system's sans-serif, which is much narrower: the page would move.
  it("name only faces index.html declares", () => {
    expect(named(themeLight.fontBody).every(declared)).toBe(true);
  });

  // The CI terminal, code and the email mark: no font file for a few lines.
  it("leave monospace to the system", () => {
    expect(themeLight.fontMono).toMatch(/^ui-monospace, .*, monospace$/);
    expect(named(themeLight.fontMono).some(declared)).toBe(false);
  });
});

// WCAG 2 contrast, worked out here from the colours themselves, so a change
// to the palette fails in a unit test, before axe meets it in a browser (and
// for the pairs axe never sees: a hover, the dark theme's cards).
type Pair = [name: string, text: string, background: string];

// The relative luminance of "#RRGGBB". A see-through colour has none of its
// own (it depends on what is behind it), so it is refused, not guessed.
const luminance = (hex: string) => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) {
    throw new Error(`${hex} is not a #RRGGBB colour`);
  }
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

// A line of the hero's grid: white laid over the opening band at the
// grid's own alpha, the way the browser composites it. Taken from grid.ts,
// never copied, so lightening or darkening the grid is measured here and
// not only in a comment. It was the heading ink until 2026-12-17, when the
// band became dark in both themes and the ink would have vanished into it.
const heroGridLine = ({ colors }: Theme) => {
  const channel = (start: number) =>
    Math.round(
      lineAlpha * parseInt(colors.brand.text.slice(start, start + 2), 16) +
        (1 - lineAlpha) * parseInt(colors.heroBand.slice(start, start + 2), 16),
    )
      .toString(16)
      .padStart(2, "0");

  return `#${[1, 3, 5].map(channel).join("")}`;
};

const contrast = (text: string, background: string) => {
  const first = luminance(text);
  const second = luminance(background);

  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};

// The pairs under the minimum, each with its ratio, so a failure names them.
const below = (minimum: number, pairs: Pair[]) =>
  pairs
    .filter(([, text, background]) => contrast(text, background) < minimum)
    .map(([name, text, background]) => {
      const ratio = contrast(text, background).toFixed(2);

      return `${name}: ${text} on ${background} is ${ratio}:1`;
    });

// Text at body sizes, and what it sits on.
const textPairs = (theme: Theme): Pair[] => {
  const { colors } = theme;
  const { ai, brand, dev, qa, story, terminal } = colors;
  // The label may be see-through: what shows is the card under it, and its
  // words pass on the card alone as well as on white.
  const featured = {
    ...colors.featured,
    labelOnCard: colors.featured.label.startsWith("#")
      ? colors.featured.label
      : colors.featured.background,
  };
  // The opening band and its grid left this list on 2026-12-17: the band
  // is a dark block in both themes now, so its words are the dark block's
  // (white, Wasabi, brand.muted) and they are measured with the footer's,
  // on the band and on a line of its grid alike.
  const surfaces: [string, string][] = [
    ["the page", colors.site.background],
    ["the Experience band", colors.cardBand],
    ["a card", colors.boxBackground],
    ["a recommendation card", colors.quoteCard],
  ];
  const onSurfaces = (name: string, text: string) =>
    surfaces.map<Pair>(([surface, background]) => [
      `${name} on ${surface}`,
      text,
      background,
    ]);

  return [
    ...onSurfaces("headings", colors.textPrimary),
    ...onSurfaces("body text", colors.site.text),
    ...onSurfaces("muted text", colors.muted),
    ...onSurfaces("a link", colors.primary),
    ...onSurfaces("the testing colour as text", qa.accent),
    ...onSurfaces("the code colour as text", dev.accent),
    ["a main button", colors.onPrimary, colors.primary],
    [
      "“Let’s talk” under the pointer",
      colors.ctaHover.text,
      colors.ctaHover.background,
    ],
    ["a main button under the pointer", colors.onPrimary, colors.primaryHover],
    ["words on a testing block", qa.onBlock, qa.block],
    ["How I test, its title", story.text, colors.storyBand],
    ["How I test, its text", story.body, colors.storyBand],
    ["How I test, a stage's number and motto", story.accent, colors.storyBand],
    ["How I test, a stage's phase", story.muted, colors.storyBand],
    ["How I test, the open stage's title", story.text, story.card],
    ["How I test, the open stage's accent", story.accent, story.card],
    ["How I test, the open stage's phase", story.muted, story.card],
    [
      "How I test, a stage's title at its shaded foot",
      story.text,
      story.cardShade,
    ],
    [
      "How I test, a stage's accent at its shaded foot",
      story.accent,
      story.cardShade,
    ],
    [
      "How I test, a stage's state at its shaded foot",
      story.muted,
      story.cardShade,
    ],
    ["How I test, what a stage catches", story.body, story.note],
    ["How I test, the note's label", story.accent, story.note],
    ["How I test, a tool", colors.muted, colors.secondaryHover],
    [
      "a reference's source over the circle in its corner",
      colors.muted,
      colors.quoteCardMark,
    ],
    ["How I use AI, its title", ai.text, colors.aiBand],
    ["How I use AI, its text", ai.body, colors.aiBand],
    ["How I use AI, the marked word", ai.onAccent, ai.accent],
    ["How I use AI, what the agent does", ai.quiet, colors.aiBand],
    ["How I use AI, the word Me", ai.accent, colors.aiBand],
    ["text on the featured card", featured.text, featured.background],
    ["muted text on the featured card", featured.muted, featured.background],
    [
      "the accent as text on the featured card",
      featured.accent,
      featured.background,
    ],
    ["the featured card's main button", featured.onAccent, featured.accent],
    [
      "the featured card's main button under the pointer",
      featured.onHover,
      featured.hover,
    ],
    ["the featured card's label", featured.onLabel, featured.labelOnCard],
    ["the testing card's main button", brand.text, brand.background],
    ["text on the footer", brand.text, brand.dark],
    ["muted text on the footer", brand.muted, brand.dark],
    ["the accent as text on the footer", brand.accent, brand.dark],
    // The strategy pages' opening band, dark in both themes since
    // 2026-12-17, and a line of the grid over it: the heading, the lead
    // and the small accent line stand on both, so each has to pass on a
    // line as well as beside one. That is what took the grid from 7% to 4%
    // on 2026-12-13, while the band was light and its lines were ink.
    ["the heading on the opening band", brand.text, colors.heroBand],
    ["the lead on the opening band", brand.muted, colors.heroBand],
    ["the accent line on the opening band", brand.accent, colors.heroBand],
    ["the heading over a grid line", brand.text, heroGridLine(theme)],
    ["the accent line over a grid line", brand.accent, heroGridLine(theme)],
    // The navigation's panels, one colour in both themes since the same
    // day: the menu across the window and the five pages under "Test
    // strategy", with a row's own fill under the pointer and on the page
    // being read.
    ["a page in the navigation's panel", brand.text, brand.panel],
    ["its line of what the page holds", brand.muted, brand.panel],
    ["the page being read", brand.accent, brand.panel],
    ["an accent button", brand.onAccent, brand.accent],
    ["words on a white button or label", brand.onLight, brand.text],
    ["an accent button under the pointer", brand.onAccent, brand.accentHover],
    ["Let’s talk", brand.onPop, brand.pop],
    ["the headline's marked word", brand.onHighlight, brand.highlight],
    ["the CI terminal's text", terminal.text, terminal.background],
    ["the CI terminal's muted text", terminal.muted, terminal.background],
    ["the CI terminal's passes", terminal.pass, terminal.background],
  ];
};

// Large text only (24px, or 19px bold, and over): the marked words of the
// big lines, and the wordmark (a drawing of letters 24px bold at the least:
// its first name takes their colour and its surname the headings'), over the
// hero and on the raised bar; and the two sentences of the Projects headline, each
// in its side's "large" colour, on the page's own colour alone (in the light
// theme those two are under 3:1 on a lavender band, so they stay off one).
const largeTextPairs = (theme: Theme): Pair[] => {
  const { colors } = theme;
  const mark = colors.quoteMark.text;

  return [
    ["the code sentence of Projects", colors.dev.large, colors.site.background],
    ["the test sentence of Projects", colors.qa.large, colors.site.background],
    ["a big line's marked words on the page", mark, colors.site.background],
    ["a big line's marked words in Experience", mark, colors.cardBand],
    // The bar stands bare on a dark block on every page of the site since
    // 2026-12-17 - the two photographs and the strategy pages' band - so
    // both halves of the wordmark are the dark block's own colours there,
    // Wasabi over white, and they are measured on the band and on a line
    // of the grid over it. They were the theme's own, the accent over the
    // heading ink, while that band was light.
    [
      "the wordmark's first name over the opening band",
      colors.brand.accent,
      colors.heroBand,
    ],
    [
      "the wordmark's first name over a grid line",
      colors.brand.accent,
      heroGridLine(theme),
    ],
    [
      "the wordmark's surname over a grid line",
      colors.brand.text,
      heroGridLine(theme),
    ],
    [
      "the wordmark's surname over the opening band",
      colors.brand.text,
      colors.heroBand,
    ],
    ["the wordmark's first name on the raised bar", mark, colors.topBar],
    [
      "the wordmark's surname on the raised bar",
      colors.textPrimary,
      colors.topBar,
    ],
  ];
};

describe("contrast", () => {
  it("is worked out as WCAG does", () => {
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contrast("#4B66FE", "#4B66FE")).toBe(1);
    // The well-known edge of AA on white: #767676 passes, #777777 does not.
    expect(contrast("#767676", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#777777", "#FFFFFF")).toBeLessThan(4.5);
    expect(() => contrast("rgba(255, 255, 255, 0.2)", "#000000")).toThrow();
  });

  it.each(themes)("gives %s text 4.5:1 or more", (_name, theme) => {
    expect(below(4.5, textPairs(theme))).toEqual([]);
  });

  it.each(themes)("gives %s large text 3:1 or more", (_name, theme) => {
    expect(below(3, largeTextPairs(theme))).toEqual([]);
  });
});
