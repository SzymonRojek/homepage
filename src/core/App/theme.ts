// "Bright blocks" design (2026-11-29, after findfusion.org.uk, the reference
// page the user picked): a white page with lavender bands, navy headings,
// one strong blue band (How I use AI) and a navy footer, with mint for a
// passing test and orange for code and for the one call to action. Every
// text pair passes WCAG AA in both themes; the comments give the ratios.
const colorNames = {
  white: "#FFFFFF",
  black: "#000000",
  // Headings and the top bar's links on the light page: 16.6:1 on white,
  // 14.7:1 on lavender.
  navy: "#001C4A",
  // Secondary text on the light page (the reference's black at 80%):
  // 12.6:1 on white, 11.1:1 on lavender.
  grey: "#333333",
  // The brand blue: the How I use AI band in the light theme, the photo's
  // panel, and the marked words of the big lines. White on it is 4.53:1, so
  // text on it is white at full strength and never muted; as large text on
  // white it is 4.53:1 and on lavender 4.0:1 (large text needs 3:1).
  blue: "#4B66FE",
  // The marked words of the big lines in the dark theme: 6.1:1 on the page,
  // 5.1:1 on its bands.
  blueSoft: "#758AFE",
  // Links and main buttons on the light page (11.0:1 on white, 9.7:1 on
  // lavender, white on it 11.0:1), the featured project card in both
  // themes, and the How I use AI band in the dark one.
  blueDark: "#162BA2",
  // A main button under the pointer: a step darker (1.3:1), white 14.4:1.
  blueDeep: "#0E1D78",
  // The passing test: the block behind "green" in the headline, the buttons
  // on the dark blocks, the ticks. Navy on it is 12.9:1. Never text on a
  // light background (1.3:1 on white).
  mint: "#65FBD2",
  mintHover: "#3FE0B8",
  // Mint as text on the light page, where the bright one cannot be read:
  // 5.4:1 on white, 4.8:1 on lavender.
  mintInk: "#00795C",
  // The testing colour as LARGE text on the white page (the Projects
  // headline): brighter than the ink, 3.3:1 on white, where large text
  // needs 3:1. Never for small text.
  mintLarge: "#00A07A",
  // The key phrase in each recommendation: a pale mint marker behind the
  // body text in the light theme (black on it 18:1), a see-through one in
  // the dark theme.
  mintMarker: "#C2FDEE",
  mintMarkerNight: "rgba(101, 251, 210, 0.24)",
  mintSoft: "#E3FEF6",
  mintBorder: "#A5F3DD",
  mintSoftNight: "rgba(101, 251, 210, 0.1)",
  mintBorderNight: "rgba(101, 251, 210, 0.35)",
  // Code, and the one call to action ("Hire me"): black on it is 9.6:1, navy
  // 7.6:1. Never text on a light background (2.2:1 on white).
  orange: "#F99A01",
  // Orange as text on the light page: 5.5:1 on white, 4.8:1 on lavender.
  orangeInk: "#9A5A00",
  // The code colour as LARGE text on the white page (the Projects
  // headline): 3.4:1 on white. Never for small text.
  orangeLarge: "#CC7700",
  orangeSoft: "#FFF4E0",
  orangeBorder: "#F6CF8F",
  orangeSoftNight: "rgba(249, 154, 1, 0.1)",
  orangeBorderNight: "rgba(249, 154, 1, 0.35)",
  // The light bands (the hero, Experience, References): 1.13:1 against the
  // white page. The reference's lighter tint (#F6F7FF) is only 1.07:1, too
  // faint to read as a block, so it is kept for the filled header.
  lavender: "#EEF0FF",
  tint: "#F6F7FF",
  line: "#D3D8F6",
  // The footer in both themes and the dark theme's page: white on it
  // 19.0:1, muted 10.7:1, mint 14.7:1, orange 8.7:1.
  night: "#060D31",
  // The dark theme's bands (the hero, Experience, References): 1.21:1
  // against the page.
  nightBand: "#121D57",
  // Its cards and its raised top bar: 1.19:1 against a band, 1.44:1 against
  // the page. Muted text on it 7.4:1.
  nightCard: "#1B2970",
  nightLine: "#2C3A85",
  nightText: "#E6E9FB",
  nightMuted: "#B9C0EE",
  // Links and main buttons in the dark theme: 9.7:1 on the page, 8.0:1 on
  // a band, 6.8:1 on a card; navy on it 8.6:1.
  nightLink: "#A9B6FF",
  nightLinkHover: "#C6CEFF",
  // The bug behind How I test.
  blueFaint: "rgba(75, 102, 254, 0.08)",
  blueSoftFaint: "rgba(117, 138, 254, 0.14)",
  // On the dark blocks (the footer, the featured card): lines, the outline
  // buttons and the small quiet squares.
  onDarkLine: "rgba(255, 255, 255, 0.2)",
  onDarkControl: "rgba(255, 255, 255, 0.14)",
  onDarkControlBorder: "rgba(255, 255, 255, 0.6)",
  onDarkQuiet: "rgba(255, 255, 255, 0.06)",
  onDarkQuietBorder: "rgba(255, 255, 255, 0.2)",
  terminal: "#0B1220",
  terminalRule: "#1E293B",
  terminalText: "#E2E8F0",
  terminalMuted: "#94A3B8",
  terminalPass: "#34D399",
};

const common = {
  breakpoints: {
    mobileMax: 767,
    tabletVerticalMax: 991,
    tabletHorizontalMax: 1199,
  },
  // The design is flat, as the reference page is: cards stand apart by
  // their colour or a thin border, not by a shadow.
  boxShadow: "none",
  // One content column for the top bar, the hero and the sections: at most
  // 1160px of content, with side gutters that grow with the screen.
  layout: {
    maxWidth: 1160,
    gutter: { mobile: 16, tablet: 32, desktop: 48 },
    // The header's height; the hero starts this far up, under it. "desktop"
    // is the two-row header from 992px (24px above and below "Hire me", 50px
    // tall, over the links); "mobile" the one row up to tablets (16px above
    // and below the 48px menu button).
    topBar: { mobile: 80, desktop: 144 },
    // The space above and below a section's content: a band's padding, the
    // gap before a section on the page colour, and the footer's top.
    section: { mobile: 24, desktop: 40 },
  },
  // Cards, panels and images: 24px, the reference's large radius.
  borderRadius: "24px",
  // Buttons, tags, badges, links and marked words: 8px.
  borderRadiusSmall: "8px",
  // One family for everything, as on the reference page: Poppins, semibold
  // for headings. The fallback is a system font scaled to it (index.html).
  fontBody: '"Poppins", "Poppins Fallback", sans-serif',
  fontDisplay: '"Poppins", "Poppins Fallback", sans-serif',
  // The CI terminal and the error screen's address: the system's own monospace
  // face, so no font file is fetched for a few lines.
  fontMono:
    'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
  // A person's own words, quoted: the lead quote in References, in italic.
  // A book face against the page's sans, as magazines set a pull quote,
  // so it reads as someone speaking rather than as the site's voice. The
  // system's own (Iowan Old Style on Apple devices, Palatino on Windows,
  // Georgia elsewhere), so no font file is fetched and nothing moves.
  fontQuote:
    '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif',
};

// The dark blocks, the same in both themes: the navy footer and the
// dark-blue featured project card, with white text, mint buttons and an
// orange call to action.
const brand = {
  // The featured project card: white 11.0:1, muted 6.2:1, mint 8.6:1.
  background: colorNames.blueDark,
  // The footer: white 19.0:1, muted 10.7:1, mint 14.7:1.
  dark: colorNames.night,
  // "green" in the hero's headline: the green of a passing test, a tilted
  // block with navy letters (12.9:1), on the light hero and the dark one.
  highlight: colorNames.mint,
  onHighlight: colorNames.navy,
  // The panel the hero's photo stands on, and the circles around it.
  photo: colorNames.blue,
  text: colorNames.white,
  muted: colorNames.nightMuted,
  line: colorNames.onDarkLine,
  // Buttons, numbers and focus rings on the dark blocks: mint, navy on it.
  accent: colorNames.mint,
  accentHover: colorNames.mintHover,
  onAccent: colorNames.navy,
  // The one call to action ("Hire me" in the top bar), the "Next" tag, the
  // dots in Experience and the decorative circles: orange, black on it.
  pop: colorNames.orange,
  onPop: colorNames.black,
  control: colorNames.onDarkControl,
  controlBorder: colorNames.onDarkControlBorder,
  quiet: colorNames.onDarkQuiet,
  quietBorder: colorNames.onDarkQuietBorder,
  // Under the filled header and its menu panel: a soft blue shadow (the
  // reference page's own) that lifts them off whatever passes beneath.
  barShadow: "0 6px 16px rgba(75, 102, 254, 0.2)",
  // Under the back-to-top button: a close shadow and a far, blue-tinted
  // one, so it reads as floating over the page.
  pillShadow:
    "0 2px 6px rgba(0, 28, 74, 0.1), 0 12px 32px rgba(75, 102, 254, 0.22)",
};

// The CI terminal is dark in both themes.
const terminal = {
  background: colorNames.terminal,
  border: colorNames.terminalRule,
  text: colorNames.terminalText,
  muted: colorNames.terminalMuted,
  pass: colorNames.terminalPass,
};

export const themeLight = {
  ...common,
  colors: {
    // Links and main buttons on the light page: dark blue (11.0:1 on white).
    primary: colorNames.blueDark,
    primaryHover: colorNames.blueDeep,
    onPrimary: colorNames.white,
    // Headings 16.6:1, body 21:1, secondary 12.6:1 on white.
    textPrimary: colorNames.navy,
    muted: colorNames.grey,
    site: {
      background: colorNames.white,
      text: colorNames.black,
    },
    // Code: orange. Test: mint. "accent" is the colour as text (the bright
    // ones cannot be read on a light page), "large" the colour as large
    // text on the page (the Projects headline), "block" the bright colour as
    // a block (the Skills list's square; the mint card, with navy words on
    // it, "onBlock").
    dev: {
      accent: colorNames.orangeInk,
      large: colorNames.orangeLarge,
      soft: colorNames.orangeSoft,
      border: colorNames.orangeBorder,
      block: colorNames.orange,
    },
    qa: {
      accent: colorNames.mintInk,
      large: colorNames.mintLarge,
      soft: colorNames.mintSoft,
      border: colorNames.mintBorder,
      block: colorNames.mint,
      onBlock: colorNames.navy,
    },
    boxBackground: colorNames.white,
    // The hero: lavender, the first of the light bands.
    heroBand: colorNames.lavender,
    // The lavender bands between the white sections (Experience).
    cardBand: colorNames.lavender,
    // A secondary button under the pointer: lavender behind its text.
    secondaryHover: colorNames.lavender,
    // References, the last section: lavender, after Skills on white, so the
    // bands alternate down to the navy footer.
    quoteBand: colorNames.lavender,
    // "How I test", the first section, right under the lavender hero: the
    // page's own white, so the light page alternates (lavender, white,
    // blue, white, lavender, white, lavender). It also clears the raised
    // top bar, which is the tint here.
    storyBand: colorNames.white,
    story: {
      text: colorNames.navy,
      body: colorNames.black,
      line: colorNames.line,
      // The ticks: a mint disc with a navy tick.
      tick: colorNames.mint,
      onTick: colorNames.navy,
      bug: colorNames.blueFaint,
    },
    // "How I use AI", the second section and the page's one strong band:
    // the brand blue. White on it is 4.53:1, so every word on it is white
    // at full strength; my side of each pair is a white card with the
    // page's own ink.
    aiBand: colorNames.blue,
    ai: {
      text: colorNames.white,
      body: colorNames.white,
      line: colorNames.onDarkLine,
      tick: colorNames.mint,
      // "mine" in the big line: mint with navy words.
      accent: colorNames.mint,
      onAccent: colorNames.navy,
      // My side of each pair.
      card: colorNames.white,
      cardText: colorNames.navy,
      cardBody: colorNames.black,
    },
    // "Hire me" under the pointer: the headings' navy with white words
    // (16.6:1), as on the reference page.
    ctaHover: { background: colorNames.navy, text: colorNames.white },
    // The marked words of a big line: the brand blue, no marker behind
    // them (large text: 4.53:1 on white, 4.0:1 on lavender).
    quoteMark: { text: colorNames.blue, background: "transparent" },
    // The recommendation cards: white on the lavender band.
    quoteCard: colorNames.white,
    // The key phrase in each recommendation.
    quoteHighlight: colorNames.mintMarker,
    // The filled header and its menu panel: the reference's lightest tint,
    // which is no band's colour, carried by its shadow.
    topBar: colorNames.tint,
    headerLine: colorNames.line,
    tile: {
      border: colorNames.line,
      borderHover: colorNames.mintBorder,
      header: colorNames.navy,
    },
    brand,
    terminal,
  },
};

export const themeDark: typeof themeLight = {
  ...common,
  colors: {
    // Links and main buttons: soft blue (9.7:1 on the page), navy on it.
    primary: colorNames.nightLink,
    primaryHover: colorNames.nightLinkHover,
    onPrimary: colorNames.navy,
    textPrimary: colorNames.white,
    muted: colorNames.nightMuted,
    site: {
      background: colorNames.night,
      text: colorNames.nightText,
    },
    // The bright colours read as text on the dark page (orange 8.7:1,
    // mint 14.7:1), so "accent", "large" and "block" are the same here.
    dev: {
      accent: colorNames.orange,
      large: colorNames.orange,
      soft: colorNames.orangeSoftNight,
      border: colorNames.orangeBorderNight,
      block: colorNames.orange,
    },
    qa: {
      accent: colorNames.mint,
      large: colorNames.mint,
      soft: colorNames.mintSoftNight,
      border: colorNames.mintBorderNight,
      block: colorNames.mint,
      onBlock: colorNames.navy,
    },
    boxBackground: colorNames.nightCard,
    // The hero: one step up from the page, as the light hero is one step
    // down from white.
    heroBand: colorNames.nightBand,
    cardBand: colorNames.nightBand,
    secondaryHover: colorNames.nightBand,
    // One step up from the page, after Skills on it, so the bands alternate
    // down to the footer.
    quoteBand: colorNames.nightBand,
    // "How I test": the page's own colour, under the hero's band (1.21:1),
    // as in the light theme. Not the raised top bar's colour, which floats
    // over it.
    storyBand: colorNames.night,
    story: {
      text: colorNames.white,
      body: colorNames.nightText,
      line: colorNames.nightLine,
      tick: colorNames.mint,
      onTick: colorNames.navy,
      bug: colorNames.blueSoftFaint,
    },
    // The dark blue in the dark theme, the page's one strong band: white
    // text (11.0:1), with my side of each pair on the page's own dark.
    aiBand: colorNames.blueDark,
    ai: {
      text: colorNames.white,
      body: colorNames.white,
      line: colorNames.onDarkLine,
      tick: colorNames.mint,
      accent: colorNames.mint,
      onAccent: colorNames.navy,
      card: colorNames.night,
      cardText: colorNames.white,
      cardBody: colorNames.nightText,
    },
    // "Hire me" under the pointer: white with black words (21:1), the
    // footer button's resting look. The light theme's navy would vanish on
    // this theme's dark header and page (the user, 2026-11-30).
    ctaHover: { background: colorNames.white, text: colorNames.black },
    // The marked words of a big line: the soft blue (6.1:1 on the page,
    // 5.1:1 on a band), no marker.
    quoteMark: { text: colorNames.blueSoft, background: "transparent" },
    // The recommendation cards on the dark References band: the card colour.
    quoteCard: colorNames.nightCard,
    quoteHighlight: colorNames.mintMarkerNight,
    // The card colour, with a thin even edge that parts it from the dark
    // page. No band takes it.
    topBar: colorNames.nightCard,
    headerLine: colorNames.nightLine,
    tile: {
      border: colorNames.nightLine,
      borderHover: colorNames.mintBorderNight,
      header: colorNames.white,
    },
    brand,
    terminal,
  },
};
