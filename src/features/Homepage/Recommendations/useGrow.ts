import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";

const duration = 350;

// A card that opens or closes grows to its new height, or shrinks to it,
// in 0.35 s, rather than jumping, so what lies under it moves down or up
// smoothly too (the user's pick from a mock-up of proposals, "proposal 6",
// 2026-12-02). Call the function it returns just before the card changes:
// it notes the height the card has on screen, even part-way through a
// change, and clears one in progress. Once the card has changed, its new
// height is measured as it would be, and the card is taken there from the
// old one. Nothing moves with reduced motion.
export const useGrow = (ref: RefObject<HTMLElement | null>, state: unknown) => {
  const from = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const element = ref.current;
    const start = from.current;
    from.current = undefined;
    if (
      !element ||
      start === undefined ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }
    const end = element.getBoundingClientRect().height;
    if (Math.abs(end - start) < 1) return;

    const reset = () => {
      element.style.removeProperty("height");
      element.style.removeProperty("overflow");
      element.style.removeProperty("transition");
    };
    element.style.height = `${start}px`;
    element.style.overflow = "hidden";
    // Read once, so the browser takes the old height before the new one.
    void element.offsetHeight;
    element.style.transition = `height ${duration / 1000}s cubic-bezier(0.2, 0.8, 0.2, 1)`;
    element.style.height = `${end}px`;
    // Done on the transition's end. Should that never come (the change was
    // dropped), the card is set free once no height transition runs on it:
    // one paused in a hidden tab still runs, and is waited for.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const growing = () =>
      element
        .getAnimations?.()
        .some(
          (animation) =>
            animation instanceof CSSTransition &&
            animation.transitionProperty === "height",
        ) ?? false;
    const finish = () => {
      clearTimeout(timer);
      element.removeEventListener("transitionend", ended);
      reset();
    };
    const ended = (event: TransitionEvent) => {
      if (event.target === element && event.propertyName === "height") {
        finish();
      }
    };
    const check = () => {
      if (growing()) timer = setTimeout(check, 100);
      else finish();
    };
    timer = setTimeout(check, duration + 100);
    element.addEventListener("transitionend", ended);
    // A press before it ends starts the next change from where this one
    // stands (the returned function), so this one must not end it later.
    return () => {
      clearTimeout(timer);
      element.removeEventListener("transitionend", ended);
    };
  }, [ref, state]);

  return useCallback(() => {
    const element = ref.current;
    if (!element) return;
    from.current = element.getBoundingClientRect().height;
    element.style.removeProperty("height");
    element.style.removeProperty("overflow");
    element.style.removeProperty("transition");
  }, [ref]);
};
