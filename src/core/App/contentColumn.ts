import { css } from "styled-components";

// The page's content column, shared by the top bar, the hero and the
// sections, so their left and right edges always line up. The gutter grows
// with the screen; the content stops at theme.layout.maxWidth and centres.
export const contentColumn = css`
  width: 100%;
  max-width: ${({ theme }) =>
    theme.layout.maxWidth + 2 * theme.layout.gutter.desktop}px;
  margin-inline: auto;
  padding-inline: ${({ theme }) => theme.layout.gutter.desktop}px;

  @media (max-width: ${({ theme }) =>
      theme.breakpoints.tabletHorizontalMax}px) {
    padding-inline: ${({ theme }) => theme.layout.gutter.tablet}px;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    padding-inline: ${({ theme }) => theme.layout.gutter.mobile}px;
  }
`;

// The two hero bands set their words in from that column, so they read as a
// hero and not as a section's first line (the user, 2026-12-15, of the
// references page's band and the homepage's together). It grows with the
// band and stops at 96px. Below 992px there is none: the band is narrow
// there and the picture's own subject fills the half the words would move
// into, so phones and tablets keep the words on the column's edge.
export const heroIndent = "clamp(32px, 5.5vw, 96px)";
