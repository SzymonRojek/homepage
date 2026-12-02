import { useEffect, type RefObject } from "react";

// The characters a label passes through on its way to its words.
const glyphs = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%&<>/";
// 1.2 s from glyphs to words, the glyphs changing every 70 ms, about 14
// times a second (the user, 2026-12-02: 0.65 s with new glyphs every frame
// read as a flicker, too fast to see the words arrive).
const duration = 1200;
const step = 70;

// A label part-way to its words: the first `settled` characters as they
// are, each letter and digit after them a random glyph. Spaces and the
// separators (·, –) stay, so the words keep their shape.
export const scramble = (
  text: string,
  settled: number,
  random: () => number = Math.random,
) =>
  text.slice(0, settled) +
  Array.from(text.slice(settled), (character) =>
    /[A-Za-z0-9]/.test(character)
      ? glyphs[Math.floor(random() * glyphs.length)]
      : character,
  ).join("");

// Plays a small label's words in, once, the first time half of it comes
// into view (the user's pick from a mock-up of proposals, "proposal 4",
// 2026-12-02): for 1.2 s its letters are random glyphs, changing about 14
// times a second, that settle into the words, left to right, like a
// query's result arriving. The words
// themselves never change: the glyphs are drawn over them (data-shown,
// shown by the label's own styles, see `decoding`), so screen readers,
// search engines and the tests always have the words, and the layout never
// moves. It works on the element itself, never on React state, so the
// build's copy is never redrawn. Nothing plays with reduced motion or
// without IntersectionObserver.
export const useDecode = (ref: RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }

    const text = element.textContent ?? "";
    let frame = 0;
    const play = () => {
      const start = performance.now();
      let drawn = -1;
      const draw = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        if (progress < 1) {
          // New glyphs once a step, not every frame.
          const current = Math.floor(elapsed / step);
          if (current !== drawn) {
            drawn = current;
            element.dataset.shown = scramble(
              text,
              Math.floor(progress * text.length),
            );
          }
          frame = requestAnimationFrame(draw);
        } else {
          delete element.dataset.shown;
        }
      };
      frame = requestAnimationFrame(draw);
    };

    // Half of it in view, so the ratio is checked too: the specification
    // reports an element as soon as its first pixel shows, whatever the
    // threshold (Chrome waits for the threshold), and isIntersecting alone
    // would start the decoding on that sliver, at the window's bottom edge.
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries.some(
            (entry) => entry.isIntersecting && entry.intersectionRatio >= 0.5,
          )
        ) {
          observer.disconnect();
          play();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      delete element.dataset.shown;
    };
  }, [ref]);
};
