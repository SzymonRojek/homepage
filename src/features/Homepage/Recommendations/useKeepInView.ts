import { useLayoutEffect, useRef, type RefObject } from "react";

// When something above a button folds away ("Show less", "Show fewer
// references"), the button moves up with it and can end above the window,
// leaving the visitor at a part of the page they never asked for. This
// brings it back into sight as it closes, and does nothing while it is
// already in sight (block: "nearest"). Only on closing: opening adds room
// below the button's top and moves nothing above it.
//
// `active` says whether the page may move at all. A card closed by a click
// somewhere else on the page is not being read (the user, 2026-12-16: a
// click off the cards folds the open one back), so bringing its button
// into sight would haul the visitor away from whatever he clicked — the
// list passes false for that one case.
export const useKeepInView = (
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  active = true,
) => {
  const wasOpen = useRef(open);

  useLayoutEffect(() => {
    if (wasOpen.current && !open && active) {
      // Called only if there: jsdom, which renders the unit tests, has none.
      ref.current?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    }
    wasOpen.current = open;
  }, [active, open, ref]);
};
