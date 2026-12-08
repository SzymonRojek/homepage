import { useTheme } from "styled-components";
import { themeDark } from "../../../../core/App/theme";
import type { Screens as ScreensData } from "../projectsData";
import { Stage, Desktop, Phone } from "./styled";

interface ScreensProps {
  screens: ScreensData;
}

// The running app at the foot of the featured card: its dashboard on a
// desktop, and the same screen on a phone standing over its right side (the
// user's pick, "C", from four proposals on 2026-12-08). The pair is in the
// app's own theme matching the page's, so a dark visitor sees the app dark:
// the theme object itself says which (App passes themeDark or themeLight),
// so the card needs no store. The build draws the light pair, and a dark
// visit draws the page anew rather than hydrating it (index.tsx), so the
// first render always matches. Below the fold: both load lazily, with their
// sizes written down so nothing moves as they arrive. On phones the desktop
// one is hidden, and a hidden lazy image is never fetched.
export const Screens = ({ screens }: ScreensProps) => {
  const theme = useTheme();
  const { desktop, phone } = theme === themeDark ? screens.dark : screens.light;
  const { mobileMax, tabletVerticalMax } = theme.breakpoints;

  return (
    <Stage>
      <Desktop
        src={desktop.src}
        srcSet={`${desktop.small} 820w, ${desktop.src} 1600w`}
        sizes={`(max-width: ${tabletVerticalMax}px) 76vw, 850px`}
        width={1600}
        height={1000}
        alt={screens.desktopAlt}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
      <Phone
        src={phone.src}
        srcSet={`${phone.small} 420w, ${phone.src} 780w`}
        sizes={`(max-width: ${mobileMax}px) 132px, 212px`}
        width={780}
        height={1688}
        alt={screens.phoneAlt}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    </Stage>
  );
};
