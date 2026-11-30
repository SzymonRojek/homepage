import { useLayoutEffect, useRef, type RefObject } from "react";

// When something above a button folds away ("Show less", "Show fewer
// references"), the button moves up with it and can end above the window,
// leaving the visitor at a part of the page they never asked for. This
// brings it back into sight as it closes, and does nothing while it is
// already in sight (block: "nearest"). Only on closing: opening adds room
// below the button's top and moves nothing above it.
export const useKeepInView = (
  ref: RefObject<HTMLElement | null>,
  open: boolean,
) => {
  const wasOpen = useRef(open);

  useLayoutEffect(() => {
    if (wasOpen.current && !open) {
      // Called only if there: jsdom, which renders the unit tests, has none.
      ref.current?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    }
    wasOpen.current = open;
  }, [open, ref]);
};
