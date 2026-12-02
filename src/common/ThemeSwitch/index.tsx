import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useAppDispatch, useAppSelector } from "../../core/hooks";
import { darkSchemeQuery, selectDarkTheme, toggleTheme } from "../themeSlice";
import { spread } from "./spread";
import { Button, MoonIcon, SunIcon } from "./styled";

// One press flips the theme. Flipping back to the OS theme follows the OS
// again (themeSlice), so there is no separate "system" option to find.
// Since 2026-12-02 the new theme opens as a circle from the button (the
// user's pick from a mock-up of proposals, "proposal 6"), where the
// browser can show it (spread.ts); elsewhere, and with reduced motion, it
// changes at once, as before.
export const ThemeSwitch = () => {
  const isDarkTheme = useAppSelector(selectDarkTheme);
  const dispatch = useAppDispatch();

  const flip = () =>
    dispatch(
      toggleTheme(window.matchMedia?.(darkSchemeQuery).matches ?? false),
    );

  return (
    <Button
      aria-label="Dark mode"
      aria-pressed={isDarkTheme}
      onClick={(event: MouseEvent<HTMLButtonElement>) =>
        // React draws the new theme at once inside the transition, so the
        // browser's picture of the new page is the new theme.
        spread(event.currentTarget, () => flushSync(flip))
      }
    >
      {isDarkTheme ? (
        <SunIcon aria-hidden="true" />
      ) : (
        <MoonIcon aria-hidden="true" />
      )}
    </Button>
  );
};
