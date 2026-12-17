import { useTheme } from "styled-components";
import { deskPhoto } from "./deskPhoto";
import deskWide from "./desk-wide.jpg";
import deskPhone from "./desk-phone.jpg";
import { Shot, Strip, wideCut } from "./styled";

// The photograph that parts How I test from How I use AI: my own two
// screens, the dashboard and the query behind it, so the section above it
// is shown as well as told. Since 2026-12-17 it is one frame shown whole at
// every width (the user: "na desktopie nie zwezaj wysokosci tego zdjecia"),
// so the two files are two sizes of it and nothing more – a phone is served
// the smaller one for its weight. Until then they were two cuts, a
// letterbox for a wide window and the whole frame for a phone.
export const DeskPhoto = () => {
  const theme = useTheme();

  return (
    <Strip>
      <picture>
        <source
          media={`(max-width: ${theme.breakpoints.mobileMax}px)`}
          srcSet={deskPhone}
        />
        {/* Below the fold on every screen, so it waits its turn: the hero's
            photo and the fonts come first. */}
        <Shot
          src={deskWide}
          alt={deskPhoto.alt}
          loading="lazy"
          decoding="async"
          width={wideCut.width}
          height={wideCut.height}
        />
      </picture>
    </Strip>
  );
};
