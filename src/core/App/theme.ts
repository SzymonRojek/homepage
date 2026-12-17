// "Plum Noir + Wasabi" (2026-11-30, from the Pinterest Palette 2026, agreed
// on a design canvas first): two colours and nothing else. Plum Noir is the
// neutral base (the ink, the bands, the dark blocks) and Wasabi the one
// accent, for every button, link, tick and highlight: the green of a passing
// test. On a light background Wasabi cannot be read (1.15:1), so the light
// theme takes a deep olive of it (#4D6B14); on the footer, Plum Noir in both
// themes, the olive is only 2.97:1, so the accent there is Wasabi itself.
// One accent per surface, not one per theme. Since 2026-12-08 the light
// theme's sections are all light (the user): How I use AI on a pale Wasabi,
// the featured card on the bands' plum, and the footer the one dark block.
// Every text pair passes WCAG AA in both themes; the comments give the
// ratios, and theme.test.ts works them out again.
// Until 2026-11-30 the design was "bright blocks" (2026-11-29, after
// findfusion.org.uk): a white page with lavender bands, navy headings, a
// brand-blue band, mint for testing and orange for code and the call to
// action.
const colorNames = {
  white: "#FFFFFF",
  black: "#000000",
  // The light page: an off-white with the faintest plum in it.
  page: "#FAF9FA",
  // The light bands (the hero, Experience, References), the featured card
  // and the soft fills: 1.17:1 against the page, a step deeper since
  // 2026-12-08 (#F1EDF0 until then, 1.10:1, too faint to part the blocks).
  surface: "#EDE6EA",
  // How I use AI in the light theme since 2026-12-08: a pale Wasabi, the
  // accent's own hue, so it parts from the plum bands by colour (1.13:1
  // against the page). The ink on it 15.4:1, the muted ink 7.3:1, the olive
  // 5.2:1. Until then the band was Plum Noir.
  wasabiMist: "#EAF0C2",
  // Plum Noir: headings and body text on the light page (17.3:1 on it,
  // 14.8:1 on a band), and the footer in both themes: white on it 18.2:1,
  // Wasabi 13.1:1.
  ink: "#1E1218",
  // Secondary text on the light page: 8.2:1 on it, 7.0:1 on a band, 8.6:1
  // on a white card. Also the photo's panel and the menu button in the
  // light theme (white on it 8.6:1).
  inkMuted: "#574850",
  // Thin lines on the light page.
  line: "#DDD3D9",
  // The foot of How I test's raised stages, which shade from white down to
  // it: the ink on it 15.9:1, the olive 5.3:1, the muted ink 7.5:1.
  cardShade: "#F3EEF1",
  // The accent on the light page: links, main buttons, ticks, the marked
  // words: 5.8:1 on the page, 5.0:1 on a band, 6.1:1 on white; white on it
  // 6.1:1. Never on Plum Noir (2.97:1): Wasabi takes its place there.
  olive: "#4D6B14",
  // A main button under the pointer: a step darker, white on it 8.4:1.
  oliveHover: "#3D5510",
  // The pale marker behind the key phrase of each recommendation: Plum Noir
  // on it 15.8:1.
  oliveMarker: "#EEF3C9",
  oliveSoft: "#F2F5E8",
  oliveBorder: "#C9D59E",
  // Wasabi: the accent in the dark theme and on every dark block: 12.6:1 on
  // the dark page, 10.8:1 on its bands, 9.0:1 on its cards, with the dark
  // page's colour on it (12.6:1).
  wasabi: "#D9E436",
  wasabiHover: "#E6EE6A",
  wasabiMarkerNight: "rgba(217, 228, 54, 0.22)",
  // The marker behind the key phrase of a recommendation, since the cards
  // took the pale olive the circle in their corner used to have
  // (2026-12-16): a wash of Wasabi, which still reads on it where the pale
  // olive marker would have vanished into it.
  wasabiMarkerSoft: "rgba(217, 228, 54, 0.35)",
  wasabiSoftNight: "rgba(217, 228, 54, 0.1)",
  wasabiBorderNight: "rgba(217, 228, 54, 0.35)",
  // The dark theme was lifted a step on 2026-12-07 (the user: its colours
  // were too dark, the footer almost black). Until then the page was
  // #140E12, the bands #22171E, How I use AI #2B1C25, the cards #2E2029 and
  // the footer #0D080B, a step under the page, which came out near black.
  // The dark page: a Plum Noir a touch lighter than the ink, so the
  // footer's Plum Noir is still the theme's darkest block. Its text 16.0:1,
  // muted 7.9:1.
  night: "#22161D",
  // The dark theme's bands (the hero, Experience, References): 1.17:1
  // against the page, 1.21:1 against the Plum Noir footer. Muted text on
  // them 6.7:1.
  nightBand: "#30232B",
  // Its cards, its raised top bar and the featured card: 1.40:1 against the
  // page, 1.20:1 against a band. Muted text on them 5.6:1.
  nightCard: "#3F2F39",
  // The reference cards themselves in the dark theme since 2026-12-16, and
  // the faint circle in their corner until then: 6% of Wasabi over the card
  // colour (1.16:1 against it, which is what the circle is drawn in now).
  // Measured on the card: the text 9.9:1, Wasabi 7.8:1 and the muted text
  // 4.9:1 — the closest to AA anything on these cards comes.
  nightCardMark: "#483A39",
  // The foot of How I test's raised stages in the dark theme, a step under
  // the card: its text 12.4:1, Wasabi 9.7:1, the muted text 6.1:1.
  nightCardShade: "#392A33",
  // Lines, and the photo's panel and the menu button (white on it 10.1:1).
  nightLine: "#4E3D47",
  // The How I use AI band in the dark theme: 1.29:1 against the page, white
  // on it 13.6:1.
  nightAi: "#3A2933",
  nightText: "#F7F4F6",
  nightMuted: "#B8AAB2",
  nightCode: "rgba(247, 244, 246, 0.06)",
  // On the dark blocks (the footer, and the dark theme's featured card):
  // lines, the outline buttons and the small quiet squares.
  onDarkLine: "rgba(255, 255, 255, 0.2)",
  onDarkControl: "rgba(255, 255, 255, 0.14)",
  onDarkControlBorder: "rgba(255, 255, 255, 0.6)",
  // A row of the navigation's panels under the pointer, and the page being
  // read (2026-12-17): their background is one flat dark colour, so the
  // area has to lift off it on its own (the user: "bgc bedzie jednolity
  // wiec w momencie hover musimy wyroznic ten obszar"). Over the panel it
  // composites to about #635A61, 1.36:1 against it, where the 0.14 of the
  // outline buttons was 1.20:1 and read as the same colour.
  onDarkRow: "rgba(255, 255, 255, 0.22)",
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
    // is the two-row header from 992px (24px above and below "Let’s talk", 50px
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
};

// What the dark blocks and the accent share in both themes: white words,
// Wasabi buttons and numbers, and the quiet controls of the footer.
const brandCommon = {
  text: colorNames.white,
  muted: colorNames.nightMuted,
  line: colorNames.onDarkLine,
  // The footer, one colour in both themes (the user, on 2026-12-07 and
  // again on 2026-12-13): the dark bands' plum. White on it 15:1, the muted
  // words 6.7:1, Wasabi 10.8:1.
  //
  // It was Plum Noir, #1E1218, the light theme's ink, until 2026-12-13.
  // Every page of the site now ends on the page's own colour, and Plum Noir
  // is only 1.04:1 against the dark page, so the wave into the footer could
  // not be seen there — the user could not tell where the footer began. **No
  // footer darker than the dark page can part from it**: 1.15:1 under
  // #22161D needs about #0F0A0D, the near-black he had removed on
  // 2026-12-07. So the footer steps up a shade instead, 1.17:1 over the dark
  // page (the step the hero's wave uses), and keeps one colour in both
  // themes at his word, where against the near-white page it is still the
  // page's one dark block.
  dark: colorNames.nightBand,
  // The navigation's own panels, one colour in both themes at the user's
  // word (2026-12-17): the menu across the window on phones and tablets,
  // and the panel of the strategy's five pages under "Test strategy". A
  // step over the dark block they stand against (1.20:1), as the dark
  // theme's cards are over its bands - which is what both panels already
  // were in that theme, so what changed is the light one. White on it
  // 11.6:1, the muted words 5.6:1, Wasabi 9.0:1.
  panel: colorNames.nightCard,
  // Words on a white button or label (the footer's copy button, the
  // website card's tag and Code link): Plum Noir, 18.2:1 on white. Its own
  // token since 2026-11-30, when those used onPop (black until then) and
  // went white on white with the new accent.
  onLight: colorNames.ink,
  // Buttons, numbers and focus rings on the dark blocks: Wasabi, with the
  // dark page's colour on it, in both themes.
  accent: colorNames.wasabi,
  accentHover: colorNames.wasabiHover,
  onAccent: colorNames.night,
  // A row of the navigation's panels under the pointer or being read.
  row: colorNames.onDarkRow,
  control: colorNames.onDarkControl,
  controlBorder: colorNames.onDarkControlBorder,
  // The footer's small squares and its scroll-up button. Opaque since
  // 2026-12-17, when the icons moved into the corner the Wasabi circle is
  // drawn from: a see-through white (0.06, as it was) let the green through
  // and left the muted icons on it unreadable. Over the footer this is the
  // step that 0.06 made there, so nothing else about them changed, and it
  // is the colour the panels already take over a dark block.
  quiet: colorNames.nightCard,
  quietBorder: colorNames.onDarkQuietBorder,
  // Under the filled header and its menu panel: a soft plum shadow that
  // lifts them off whatever passes beneath.
  barShadow: "0 6px 16px rgba(30, 18, 24, 0.12)",
  // Under the back-to-top button: a close shadow and a far one, so it
  // reads as floating over the page.
  pillShadow:
    "0 2px 6px rgba(30, 18, 24, 0.1), 0 12px 32px rgba(30, 18, 24, 0.18)",
};

// The light theme's accent is the olive.
const brandLight = {
  ...brandCommon,
  // A Plum Noir fill with white words (18.2:1): the testing card's main
  // button and the menu button under the pointer. It was the featured
  // card's colour too until 2026-12-08, when that card got its own set
  // (colors.featured).
  background: colorNames.ink,
  // "green" in the hero's headline: the accent as a tilted block with
  // white letters (6.1:1).
  highlight: colorNames.olive,
  onHighlight: colorNames.white,
  // The panel the hero's photo stands on, the menu button and the arrows
  // in How I test: the muted plum, white on it 8.6:1.
  photo: colorNames.inkMuted,
  // The one call to action ("Let’s talk" in the top bar), the "Next" tag, the
  // dots in Experience and the decorative circles: the accent, white on it.
  pop: colorNames.olive,
  onPop: colorNames.white,
};

// The dark theme's accent is Wasabi everywhere.
const brandDark: typeof brandLight = {
  ...brandCommon,
  // The card colour, white on it 12.5:1 (see brandLight).
  background: colorNames.nightCard,
  highlight: colorNames.wasabi,
  onHighlight: colorNames.night,
  photo: colorNames.nightLine,
  pop: colorNames.wasabi,
  onPop: colorNames.night,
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
    // Links and main buttons on the light page: the olive (5.8:1 on the
    // page), white on it 6.1:1.
    primary: colorNames.olive,
    primaryHover: colorNames.oliveHover,
    onPrimary: colorNames.white,
    // Headings and body text 17.3:1, secondary 8.2:1 on the page.
    textPrimary: colorNames.ink,
    muted: colorNames.inkMuted,
    site: {
      background: colorNames.page,
      text: colorNames.ink,
    },
    // Code and test. There is one accent now, so testing is the accent and
    // code is the ink: "accent" is the colour as text, "large" as large text
    // (the Projects headline), "block" as a block (the Skills list's square;
    // the website's project card, with "onBlock" words on it).
    dev: {
      accent: colorNames.ink,
      large: colorNames.ink,
      soft: colorNames.surface,
      border: colorNames.line,
      block: colorNames.ink,
    },
    qa: {
      accent: colorNames.olive,
      large: colorNames.olive,
      soft: colorNames.oliveSoft,
      border: colorNames.oliveBorder,
      block: colorNames.olive,
      onBlock: colorNames.white,
      // The half circle in the corner of the website's card (the testing
      // block): a deeper olive on the olive, tone on tone (Wasabi for a
      // moment on 2026-11-30, until the user asked for a darker one).
      // Decoration, never behind words.
      mark: colorNames.oliveHover,
    },
    boxBackground: colorNames.white,
    // The hero: the surface, the first of the light bands.
    // The opening band of the pages that have one - the strategy's five -
    // is dark in both themes since 2026-12-17, at the user's word: the
    // navigation and the band it stands on are not to change with the
    // theme. It was the light band (#EDE6EA) until then, which is what
    // every other mention of "the hero's band" in the light theme means.
    // The homepage and the references page open on a photograph under a
    // Plum Noir veil, so all three opening bands are now dark.
    heroBand: colorNames.nightBand,
    // The bands between the sections on the page's colour (Experience).
    cardBand: colorNames.surface,
    // A secondary button under the pointer: the surface behind its text.
    secondaryHover: colorNames.surface,
    // References, the last section: a band, after Skills on the page, so
    // the bands alternate down to the Plum Noir footer.
    // "How I test", the first section, right under the hero: the page's own
    // colour, so the light page alternates (band, page, Plum Noir, page,
    // band, page, band). It also clears the raised top bar, which is white.
    storyBand: colorNames.page,
    story: {
      text: colorNames.ink,
      body: colorNames.ink,
      line: colorNames.line,
      // A stage's number, motto and open border in the accent: 5.8:1 on the
      // page, 6.1:1 on the open stage's card. Its phase and the quiet words
      // in the muted ink: 8.2:1 on the page, 8.6:1 on the card.
      accent: colorNames.olive,
      muted: colorNames.inkMuted,
      // The four stages stand on white cards that shade a step down to
      // their foot, so they read as slabs with a lit top.
      card: colorNames.white,
      cardShade: colorNames.cardShade,
      // Their relief (the user, 2026-12-01: the page is flat, and these
      // tiles alone stand off it, visibly and in three dimensions): a close
      // shadow, a far one and a lit top; higher under the open stage and the
      // one under the pointer. Plum-tinted, as the header's and the
      // back-to-top button's. A faint 1px ring round each went the same day,
      // as it read as a border, and so did a darker bottom edge, which
      // looked wrong.
      raise:
        "0 2px 4px rgba(30, 18, 24, 0.08), 0 10px 24px rgba(30, 18, 24, 0.12), inset 0 1px 0 rgba(255, 255, 255, 1)",
      raiseHigh:
        "0 4px 8px rgba(30, 18, 24, 0.1), 0 18px 40px rgba(30, 18, 24, 0.18), inset 0 1px 0 rgba(255, 255, 255, 1)",
      // "What I catch in practice" beside the checks: a band's tone, the
      // ink on it 14.8:1.
      note: colorNames.surface,
    },
    // "How I use AI", the second section: a pale Wasabi since 2026-12-08
    // (Plum Noir until then, a dark block in the middle of the light page,
    // which the user did not want). The ink on it 15.4:1; what the agent
    // does is the quieter voice, the muted ink (7.3:1); "mine" and "Me" in
    // the olive (5.2:1), the marked word as an olive block with white
    // letters (6.1:1), as "green" in the hero.
    aiBand: colorNames.wasabiMist,
    ai: {
      text: colorNames.ink,
      body: colorNames.ink,
      quiet: colorNames.inkMuted,
      line: colorNames.oliveBorder,
      accent: colorNames.olive,
      onAccent: colorNames.white,
    },
    // The featured project card, light since 2026-12-08 (Plum Noir until
    // then): the bands' plum, the ink on it 14.8:1, the muted ink 7.0:1, the
    // olive's circle, ticks and numbers 5.0:1, an olive main button with
    // white words that turns Plum Noir under the pointer, a white label and
    // links outlined in the ink.
    featured: {
      background: colorNames.surface,
      text: colorNames.ink,
      muted: colorNames.inkMuted,
      accent: colorNames.olive,
      onAccent: colorNames.white,
      hover: colorNames.ink,
      onHover: colorNames.white,
      label: colorNames.white,
      onLabel: colorNames.ink,
      linkBorder: "rgba(30, 18, 24, 0.6)",
      linkHover: "rgba(30, 18, 24, 0.06)",
      linkHoverBorder: colorNames.ink,
      // The hairline round the app's screenshots, so the app's own pale
      // page parts from the card (since 2026-12-08).
      screenEdge: "rgba(30, 18, 24, 0.14)",
    },
    // "Let’s talk" under the pointer: Plum Noir with white words (18.2:1).
    ctaHover: { background: colorNames.ink, text: colorNames.white },
    // The marked words of a big line: the olive, no marker behind them
    // (5.8:1 on the page, 5.0:1 on a band).
    quoteMark: { text: colorNames.olive, background: "transparent" },
    // **The recommendation cards took the pale olive on 2026-12-16** (the
    // user: the colour the circle in their corner had), so the card and the
    // circle changed places — the circle is white on it now (1.09:1, as
    // faint as it was the other way about), and the card is 1.05:1 against
    // the page, a shade more than the white it was. Measured on the page:
    // the ink on it 16.5:1, the muted text 7.8:1, the olive button 5.8:1
    // and 7.6:1 under the pointer.
    quoteCard: colorNames.oliveSoft,
    quoteCardMark: colorNames.white,
    // The writer's name and the card's "Read more", one colour for both
    // (the user, 2026-12-16): **the colour the "Let’s talk" button is
    // filled with**, which is the olive the whole light theme uses for its
    // links and buttons, and its hover tone under the pointer. Two others
    // stood here first that day — Wasabi, 1.26:1 on a pale card and
    // unreadable, and the dark theme's card colour at 9.8:1.
    quoteCardLink: colorNames.olive,
    quoteCardLinkHover: colorNames.oliveHover,
    // The key phrase in each recommendation: a wash of Wasabi, since the
    // pale olive marker is the card's own colour now.
    quoteHighlight: colorNames.wasabiMarkerSoft,
    // The filled header and its menu panel: white, which is no band's
    // colour, carried by its shadow.
    topBar: colorNames.white,
    headerLine: colorNames.line,
    tile: {
      border: colorNames.line,
      borderHover: colorNames.oliveBorder,
      header: colorNames.ink,
    },
    brand: brandLight,
    terminal,
  },
};

export const themeDark: typeof themeLight = {
  ...common,
  colors: {
    // Links and main buttons: Wasabi (12.6:1 on the page), the dark page's
    // colour on it.
    primary: colorNames.wasabi,
    primaryHover: colorNames.wasabiHover,
    onPrimary: colorNames.night,
    textPrimary: colorNames.nightText,
    muted: colorNames.nightMuted,
    site: {
      background: colorNames.night,
      text: colorNames.nightText,
    },
    // Code is the text colour and testing is Wasabi, which reads as text
    // here, so "accent", "large" and "block" are the same.
    dev: {
      accent: colorNames.nightText,
      large: colorNames.nightText,
      soft: colorNames.nightCode,
      border: colorNames.nightLine,
      block: colorNames.nightText,
    },
    qa: {
      accent: colorNames.wasabi,
      large: colorNames.wasabi,
      soft: colorNames.wasabiSoftNight,
      border: colorNames.wasabiBorderNight,
      block: colorNames.wasabi,
      onBlock: colorNames.night,
      // The olive on the Wasabi card.
      mark: colorNames.olive,
    },
    boxBackground: colorNames.nightCard,
    // The hero: one step up from the page, as the light hero is one step
    // down from it.
    heroBand: colorNames.nightBand,
    cardBand: colorNames.nightBand,
    secondaryHover: colorNames.nightBand,
    // One step up from the page, after Skills on it, so the bands alternate
    // down to the footer.
    // "How I test": the page's own colour, under the hero's band (1.17:1),
    // as in the light theme. Not the raised top bar's colour, which floats
    // over it.
    storyBand: colorNames.night,
    story: {
      text: colorNames.nightText,
      body: colorNames.nightText,
      line: colorNames.nightLine,
      // The accent 12.6:1 on the page, 9.0:1 on the card; the muted words
      // 7.9:1 and 5.6:1.
      accent: colorNames.wasabi,
      muted: colorNames.nightMuted,
      card: colorNames.nightCard,
      cardShade: colorNames.nightCardShade,
      // A shadow barely shows on the dark page, so a light edge along the
      // top carries the lift too (a faint ring round the card went on
      // 2026-12-01: it read as a border).
      raise:
        "0 2px 4px rgba(0, 0, 0, 0.5), 0 10px 24px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
      raiseHigh:
        "0 4px 8px rgba(0, 0, 0, 0.55), 0 18px 40px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.12)",
      // The note: the dark bands' tone, the text on it 13.7:1.
      note: colorNames.nightBand,
    },
    // The page's one strong band: a Plum Noir a step up from the page,
    // white text (13.6:1), the agent's voice muted (6.1:1).
    aiBand: colorNames.nightAi,
    ai: {
      text: colorNames.white,
      body: colorNames.white,
      quiet: colorNames.nightMuted,
      line: colorNames.onDarkLine,
      accent: colorNames.wasabi,
      onAccent: colorNames.night,
    },
    // The featured project card: the card colour (1.40:1 against the page),
    // white 12.5:1, muted 5.6:1, Wasabi 9.0:1; a Wasabi main button with the
    // dark page's colour on it, white under the pointer, a see-through white
    // label and links outlined in white.
    featured: {
      background: colorNames.nightCard,
      text: colorNames.white,
      muted: colorNames.nightMuted,
      accent: colorNames.wasabi,
      onAccent: colorNames.night,
      hover: colorNames.white,
      onHover: colorNames.ink,
      label: colorNames.onDarkControl,
      onLabel: colorNames.white,
      linkBorder: colorNames.onDarkControlBorder,
      linkHover: colorNames.onDarkControl,
      linkHoverBorder: colorNames.white,
      screenEdge: "rgba(255, 255, 255, 0.16)",
    },
    // "Let’s talk" under the pointer: white with black words (21:1), the
    // footer button's resting look. Plum Noir would vanish on this theme's
    // dark header and page.
    ctaHover: { background: colorNames.white, text: colorNames.black },
    // The marked words of a big line: Wasabi (12.6:1 on the page, 10.8:1 on
    // a band), no marker.
    quoteMark: { text: colorNames.wasabi, background: "transparent" },
    // The recommendation cards: the two changed places here as well, so the
    // card is the tone its circle had and the circle the card's own colour
    // (1.14:1 against it, as before).
    quoteCard: colorNames.nightCardMark,
    quoteCardMark: colorNames.nightCard,
    // The name and "Read more" in Wasabi here, the colour of the circle in
    // the footer (7.8:1 on the card), lifting to its hover tone (8.4:1).
    quoteCardLink: colorNames.wasabi,
    quoteCardLinkHover: colorNames.wasabiHover,
    quoteHighlight: colorNames.wasabiMarkerNight,
    // The card colour, with a thin even edge that parts it from the dark
    // page. No band takes it.
    topBar: colorNames.nightCard,
    headerLine: colorNames.nightLine,
    tile: {
      border: colorNames.nightLine,
      borderHover: colorNames.wasabiBorderNight,
      header: colorNames.nightText,
    },
    brand: brandDark,
    terminal,
  },
};
