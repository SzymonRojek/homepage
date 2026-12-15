import styled from "styled-components";

// The two cuts of the photograph, in pixels (index.tsx picks between them).
// The strip takes its height from the window's width and these proportions,
// so each cut is shown whole: the photograph's right-hand third is me at the
// desk, and any crop from the sides takes my head off the page.
export const wideCut = { width: 1216, height: 520 } as const;
export const phoneCut = { width: 860, height: 587 } as const;

// Past this the strip would eat the screen, so a window wider than the
// photograph crops it – from the bottom alone, where the desk is (see Shot).
const maxHeight = 520;

const strip = (cut: { width: number; height: number }) =>
  `min(calc(100vw * ${cut.height} / ${cut.width}), ${maxHeight}px)`;

// A full-bleed photograph between How I test and How I use AI (the user,
// 2026-12-15). It takes the whole window as the bands do, and carries the
// "section-band" class so that the band under it and the section over it
// meet it edge to edge, with no strip of the page's colour between.
export const Strip = styled.div.attrs({ className: "section-band" })`
  position: relative;
  overflow: hidden;
  margin-inline: calc(50% - 50vw);
  height: ${strip(wideCut)};
  /* Under the picture until it arrives, so a slow line shows the band's
     colour rather than the page flashing through. */
  background-color: ${({ theme }) => theme.colors.cardBand};

  .section-band + & {
    margin-top: 0;
  }

  picture {
    display: block;
    height: 100%;
  }

  /* The phone's cut is the whole frame, almost square: a letterbox on a
     narrow screen would be a smear. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    height: ${strip(phoneCut)};
  }
`;

export const Shot = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* Aligned to the top, so the only crop a wide window makes is off the
     bottom, where the desk is, and the screens and my head stay. */
  object-position: center top;
`;
