import styled from "styled-components";

// The frame, in pixels, and the same frame at a phone's size (index.tsx
// picks between them for weight alone). Since 2026-12-17 the strip is the
// whole photograph at every width – the user, of the frame he gave that
// day: "na desktopie nie zwezaj wysokosci tego zdjecia". It takes its
// height from the window's width and the frame's own proportions, so
// nothing is cropped anywhere: not from the sides, where my head is, and
// not from the bottom either, where a 520px letterbox used to cut the desk
// away on wide windows.
export const wideCut = { width: 1216, height: 830 } as const;
export const phoneCut = { width: 860, height: 587 } as const;

const strip = (cut: { width: number; height: number }) =>
  `calc(100vw * ${cut.height} / ${cut.width})`;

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

  /* A phone is served a smaller copy of the same frame, so the strip keeps
     one shape at every width. */
  @media (max-width: ${({ theme }) => theme.breakpoints.mobileMax}px) {
    height: ${strip(phoneCut)};
  }
`;

export const Shot = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  /* Nothing is cropped at any width now that the strip keeps the frame's
     own proportions; the top alignment stands for the rounding a browser
     does, so what it could ever lose is a pixel of the desk. */
  object-position: center top;
`;
