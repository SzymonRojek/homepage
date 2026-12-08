import styled from "styled-components";

// The stage runs out to the card's right and bottom edges, so the card cuts
// both screenshots, as the hero's panel cuts the photo. Its height follows
// its width (the proportions of the design, "C", at 1160px), so the pair
// keeps its look as the card narrows. On phones only the phone screenshot
// is there, as a rounded window beside the numbers (the card places it).
//
// Two circles in the card's accent lie under the pictures' corners, as the
// hero's lie under its photo's panel (the user, 2026-12-08: "under those
// corners"): a large one under the phone screenshot's top-right corner and
// a small one under the desktop one's top-left, each centred on its corner
// and sized from the stage, so they keep their places at every width (the
// first circle was drawn from the card's foot, and drifted from the
// pictures as the card narrowed). Neither reaches the card's edge, so no
// strip of the card's colour can show between them, and the stage stands
// far enough under the words that neither lies behind them. On phones they
// give way to the card's own circle in its top-right corner.
export const Stage = styled.div`
  position: relative;
  aspect-ratio: 1116 / 420;
  margin: 44px -40px -40px 0;

  &::before,
  &::after {
    content: "";
    position: absolute;
    aspect-ratio: 1;
    background: ${({ theme }) => theme.colors.featured.accent};
    border-radius: 50%;
    transform: translate(-50%, -50%);
  }

  /* Under the phone's top-right corner. */
  &::before {
    top: 13%;
    left: 90.5%;
    width: 16%;
  }

  /* Under the desktop's top-left corner. */
  &::after {
    top: 0;
    left: 0;
    width: 5.5%;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    aspect-ratio: auto;
    height: 252px;
    margin: 24px 0 0;

    &::before,
    &::after {
      display: none;
    }
  }

  /* Forced colours would paint them as discs of the text colour. */
  @media (forced-colors: active) {
    &::before,
    &::after {
      display: none;
    }
  }
`;

// The app on a desktop: three quarters of the stage, from its left edge,
// running off the card's bottom.
export const Desktop = styled.img`
  /* Over both circles, whichever the stage draws last. */
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  width: 76%;
  height: auto;
  border: 1px solid ${({ theme }) => theme.colors.featured.screenEdge};
  border-radius: 12px 12px 0 0;

  /* Too small to read on a phone. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    display: none;
  }
`;

// The app on a phone, standing over the desktop one's right edge, parted
// from it by a rim of the card's own colour.
export const Phone = styled.img`
  position: absolute;
  z-index: 1;
  top: 13%;
  left: 71.5%;
  width: 19%;
  height: auto;
  border: 6px solid ${({ theme }) => theme.colors.featured.background};
  border-radius: 24px;

  /* On phones a window onto the top of the app's screen, the stage's whole
     size, rounded all round, so the crop reads as meant. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top;
    border: 1px solid ${({ theme }) => theme.colors.featured.screenEdge};
    border-radius: 16px;
  }
`;
