import { useTheme } from "styled-components";
import { deskPhoto } from "./deskPhoto";
import deskWide from "./desk-wide.jpg";
import deskPhone from "./desk-phone.jpg";
import { Shot, Strip, wideCut } from "./styled";

// The photograph that parts How I test from How I use AI: my own two
// screens, the dashboard and the query behind it, so the section above it
// is shown as well as told. Two cuts of the one frame, not two sizes of it:
// a phone's strip is far taller in proportion than a desktop's, and the
// whole frame fits it, while a wide window takes a letterbox of the same
// photograph. Both hold the two screens and me, which is the picture.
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
