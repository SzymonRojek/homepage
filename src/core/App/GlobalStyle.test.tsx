import { renderToStaticMarkup } from "react-dom/server";
import type { DefaultTheme } from "styled-components";
import { ServerStyleSheet, ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { GlobalStyle } from "./GlobalStyle";
import { themeDark, themeLight } from "./theme";

// styled-components writes its rules into the document's own stylesheet rather
// than into the text of a <style> tag, so reading that text back gives nothing.
// The CSS is collected as text instead, the way the build does it for the
// static page (src/entry-server.tsx).
const css = (theme: DefaultTheme) => {
  const sheet = new ServerStyleSheet();

  try {
    renderToStaticMarkup(
      sheet.collectStyles(
        <ThemeProvider theme={theme}>
          <GlobalStyle />
        </ThemeProvider>,
      ),
    );

    return sheet.getStyleTags().toLowerCase();
  } finally {
    sheet.seal();
  }
};

const rule = (selector: string, declaration: string) =>
  new RegExp(`${selector}\\s*\\{[^}]*${declaration}`);

// A font stack as a pattern: the collected CSS may drop the space after a
// comma.
const stack = (fonts: string) => fonts.toLowerCase().replaceAll(", ", ",\\s*");

describe("the page's type", () => {
  it("sets the text in the theme's body font", () => {
    expect(css(themeLight)).toMatch(
      rule("body", `font-family:\\s*${stack(themeLight.fontBody)}`),
    );
  });

  // Semibold: the family's bold is heavy at heading sizes.
  it("sets the headings in the display font, semibold", () => {
    const headings = "h1,\\s*h2,\\s*h3,\\s*h4";
    const styles = css(themeLight);

    expect(styles).toMatch(
      rule(headings, `font-family:\\s*${stack(themeLight.fontDisplay)}`),
    );
    expect(styles).toMatch(rule(headings, "font-weight:\\s*600"));
  });
});

// A link to a section lands a little under the window's top edge, at every
// width. Until 2026-12-16 it had to clear the header, which followed the
// window and was in sight again after a link: the padding was the bar's own
// height, which differs by screen, and that air. The bar stands at the top
// of the page now and covers nothing, so the air is all that is left.
describe("a link to a section", () => {
  const { layout } = themeLight;

  it("lands a little under the window's top edge", () => {
    expect(css(themeLight)).toMatch(
      rule("html", "scroll-padding-top:\\s*16px"),
    );
  });

  it("leaves no room for a header that no longer covers it", () => {
    const styles = css(themeLight);

    for (const height of [layout.topBar.desktop, layout.topBar.mobile]) {
      expect(styles).not.toMatch(
        rule("html", `scroll-padding-top:\\s*${height + 16}px`),
      );
    }
    // One value, so no width gets a padding of its own back.
    expect([...styles.matchAll(/scroll-padding-top/g)]).toHaveLength(1);
  });
});

// The references' grid rearranging (Recommendations/reflow.ts, 2026-12-16):
// the cards travel to their new places over a page that stands still, so
// the theme's circle, which is the other thing these pseudo-elements draw,
// is not what is painted while a card opens.
describe("the references' cards moving", () => {
  const marked = "html\\[data-cards-moving\\]";

  it("drops the old page's picture, so the new layout stands under the cards", () => {
    expect(css(themeLight)).toMatch(
      rule(`${marked}::view-transition-old\\(root\\)`, "display:\\s*none"),
    );
  });

  it("carries them in the step a card's own relief takes", () => {
    const styles = css(themeLight);

    expect(styles).toMatch(
      new RegExp(
        `${marked}::view-transition-group\\(\\*\\)[^}]*animation-duration:\\s*0\\.35s`,
      ),
    );
    expect(styles).toMatch(
      new RegExp(
        `${marked}::view-transition-group\\(\\*\\)[^}]*cubic-bezier\\(0\\.2,\\s*0\\.8,\\s*0\\.2,\\s*1\\)`,
      ),
    );
  });

  // The theme's circle is drawn over the old page on purpose, so the page
  // it leaves must still be painted there: these rules are the cards' alone.
  it("leaves the theme's own circle the page it is drawn over", () => {
    const others = css(themeLight).replaceAll(
      /html\[data-cards-moving\][^{]*\{[^}]*\}/g,
      "",
    );

    expect(others).toContain("::view-transition-old(root)");
    expect(others).not.toMatch(
      /::view-transition-old\(root\)[^}]*display:\s*none/,
    );
  });
});

describe("the window's scrollbar", () => {
  it.each<[string, DefaultTheme]>([
    ["light", themeLight],
    ["dark", themeDark],
  ])("takes the %s theme's interactive colour", (_name, theme) => {
    const styles = css(theme);

    expect(styles).toMatch(
      rule(
        "::-webkit-scrollbar-thumb",
        `background-color:\\s*${theme.colors.primary.toLowerCase()}`,
      ),
    );
    expect(styles).toMatch(
      rule(
        "::-webkit-scrollbar-thumb:hover",
        `background-color:\\s*${theme.colors.primaryHover.toLowerCase()}`,
      ),
    );
    // Firefox, and Safari from 26.2, have no pseudo-element and take the
    // standard property instead.
    expect(styles).toMatch(
      rule(
        "html",
        `scrollbar-color:\\s*${theme.colors.primary.toLowerCase()} transparent`,
      ),
    );
  });

  it("leaves the lane the page's colour, so no stripe runs beside the dark bands", () => {
    expect(css(themeLight)).toMatch(
      rule("::-webkit-scrollbar-track", "background:\\s*transparent"),
    );
  });

  // A width on ::-webkit-scrollbar turns the system's overlay bar into a
  // classic one that never leaves: right on a desktop, clutter on a phone.
  it("only keeps the bar in sight where a pointer can grab it", () => {
    expect(css(themeLight)).toMatch(
      /@media\s*\(hover:\s*hover\)\s+and\s+\(pointer:\s*fine\)\s*\{[^@]*::-webkit-scrollbar\s*\{/,
    );
  });
});
