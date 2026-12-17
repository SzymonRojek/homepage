import { useEffect } from "react";
import { themeLight } from "../core/App/theme";

// The three widths where the page changes shape. They are the same in both
// themes (`themeDark` is typed from `themeLight`), so one read is enough,
// and reading them here keeps this file from drifting from the media
// queries the components themselves are written with.
const queries = Object.values(themeLight.breakpoints).map(
  (width) => `(max-width: ${width}px)`,
);

// **The layout changes in one frame, as the theme does** (the user,
// 2026-12-17: dragging the window narrower brought the hamburger, and
// something of the navigation flashed with it). Crossing 992px swaps the
// row of links for the phone menu, and the menu's closed state carries a
// transition whose `visibility` waits 0.35 s, so that the block can be
// seen while it rolls up when a visitor closes it. The browser starts
// that transition on a media query's change as readily as on a click, so
// the menu stood open across the page for a third of a second before it
// went - measured at 0.30 s on a strategy page while the menu was shut.
//
// So while the window crosses one of those widths the document is marked
// and every transition on the page is off (GlobalStyle), as it is while
// the theme changes: the page simply has its new shape, with nothing of
// the old one easing out of the way. The mark is lifted two frames later,
// once the new layout has been painted, where no property is changing any
// more and nothing can start a transition.
export const useLayoutChange = () => {
  useEffect(() => {
    const lists = queries
      .map((query) => window.matchMedia?.(query))
      .filter((list): list is MediaQueryList => Boolean(list));

    if (!lists.length) {
      return;
    }

    const root = document.documentElement;
    let frame = 0;

    const atOnce = () => {
      root.dataset.layoutChanging = "";
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          delete root.dataset.layoutChanging;
        });
      });
    };

    lists.forEach((list) => list.addEventListener("change", atOnce));

    return () => {
      lists.forEach((list) => list.removeEventListener("change", atOnce));
      cancelAnimationFrame(frame);
      delete root.dataset.layoutChanging;
    };
  }, []);
};
