import { useEffect, type RefObject } from "react";

// The cursor's blinks at the end of the line, which the heading's styles
// play: one, of 0.9 s.
export const cursor = { blink: 900, blinks: 1 };

// How long each keystroke, each deleted letter and each pause takes: a
// person's typing, unhurried, and a step held long enough to read it (the
// user, 2026-12-03, after 55, 95 and 100 ms a letter and 0.3 to 0.5 s of
// pause: slower, with longer breaks), its letters deleted quickly, as
// deleting needs no reading, and how long the cursor then stays at the end
// of the line: its blinks and a moment more, so the last has ended on "off"
// before the typing is taken away. For the footer's heading the typing
// takes 4.0 s and the blink 0.9 s, 4.9 s in all: within the 5 s past which
// WCAG 2.2.2 wants a way to stop motion that starts by itself. Keep it
// there if the words or the pace change (a test adds it up); this pace
// fits one step before the last words, not two.
export const timing = {
  type: 120,
  erase: 30,
  hold: 800,
  gap: 80,
  rest: cursor.blink * cursor.blinks + 50,
};

export interface Frame {
  // What is typed so far, the cursor after it.
  text: string;
  // How long this frame stays.
  wait: number;
  // The typing is done: the cursor blinks at the end of the line.
  idle?: boolean;
}

// The frames of the typing, worked out ahead: each step typed a letter at a
// time, held, deleted letter by letter, then the last words typed, and the
// cursor left blinking after them. After the last frame the element shows
// its own words alone.
export const typingFrames = (
  steps: readonly string[],
  last: string,
  pace = timing,
): Frame[] => {
  const frames: Frame[] = [];
  for (const step of steps) {
    for (let length = 1; length <= step.length; length++) {
      frames.push({ text: step.slice(0, length), wait: pace.type });
    }
    frames.push({ text: step, wait: pace.hold });
    for (let length = step.length - 1; length >= 0; length--) {
      frames.push({ text: step.slice(0, length), wait: pace.erase });
    }
    frames.push({ text: "", wait: pace.gap });
  }
  for (let length = 1; length <= last.length; length++) {
    frames.push({ text: last.slice(0, length), wait: pace.type });
  }
  frames.push({ text: last, wait: pace.rest, idle: true });
  return frames;
};

// Types a few words in the place of an element's own, one after another,
// deleting each, then types its own, a cursor after the letters, solid as it
// types, blinking once at the end and gone while it is off (the user's
// word): each time the element starts to come into view, from its first
// pixel (the footer heading's ending since 2026-12-02, the user's pick:
// "is tested", then "users can trust"), so the line appears being
// typed and no whole line is shown first and then taken back. Out of view
// again, the words are back at once, and it types again the next time.
// How it started, all at the user's word: once the whole of the words was
// in view, until he saw a line he had begun to read change while the page
// still moved (2026-12-02); then 2 s after the page stood still, then 2 s
// after the words came into view, every time; then, on 2026-12-03, as the
// footer appears again, from the first pixel. Several rounds, an endless
// loop with a pause button and a play button were asked about the same day
// and left out: past 5 s, motion needs a way to stop it (below).
// The element's own words never change: the typing is drawn over them
// (data-shown, and data-idle while the cursor blinks, shown by the
// element's own styles), so screen readers, search engines and the tests
// always have the final words, and nothing moves as long as each step is no
// longer than they are.
// It works on the element itself, never on React state, so the build's copy
// is never redrawn. Nothing plays with reduced motion or without
// IntersectionObserver.
export const useTypewriter = (
  ref: RefObject<HTMLElement | null>,
  steps: readonly string[],
) => {
  useEffect(() => {
    const element = ref.current;
    if (
      !element ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ) {
      return;
    }

    const frames = typingFrames(steps, element.textContent ?? "");
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The element's own words alone, and nothing waiting to play.
    const reset = () => {
      clearTimeout(timer);
      delete element.dataset.shown;
      delete element.dataset.idle;
    };
    const show = (index: number) => {
      const frame = frames[index];
      if (!frame) {
        reset();
        return;
      }
      element.dataset.shown = frame.text;
      if (frame.idle) element.dataset.idle = "";
      timer = setTimeout(() => show(index + 1), frame.wait);
    };

    // Told as the words begin to show and as the last of them goes.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        reset();
        if (entry.isIntersecting) show(0);
      },
      { threshold: 0 },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      reset();
    };
  }, [ref, steps]);
};
