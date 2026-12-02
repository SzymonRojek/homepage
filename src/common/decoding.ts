import { css } from "styled-components";

// The styles a label needs to decode (useDecode): while it plays, its own
// words turn clear and the glyphs are drawn over them in their place, in
// the label's colour (--ink, which the label sets as its colour), on one
// line. The glyphs are hidden from screen readers by the empty text after
// the slash, so the decoding shows only where a browser knows that form:
// elsewhere (Safari before 17.4, older Firefox) the label keeps its words
// and nothing is read twice. The plain line before it stays for the
// contentFallback test's sake.
export const decoding = css`
  position: relative;
  color: var(--ink);

  @supports (content: "a" / "") {
    &[data-shown] {
      color: transparent;
    }

    &[data-shown]::after {
      content: attr(data-shown);
      content: attr(data-shown) / "";
      position: absolute;
      top: 0;
      left: 0;
      color: var(--ink);
      white-space: pre;
    }
  }
`;
