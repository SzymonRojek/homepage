import { useEffect, type RefObject } from "react";

// The cursor's blinks at the end of the line, which the heading's styles
// play: one, of 0.9 s.
export const cursor = { blink: 900, blinks: 1 };

// How long the whole of the words have to be in view before the typing
// starts, each time they come into view: the visitor reads the line as it
// is first. It started the moment the words were in view until the user saw
// the problem (2026-12-02): arriving by a scroll, the words began to change
// before anyone had read them. Seven words at an average reading pace,
// about 240 a minute, take 1.75 s. Nothing moves while it runs, so it is no
// part of the 5 s below.
export const readFirst = 2000;

// The whole of the words in view, give or take a sliver: on a zoomed page
// the sums can round a whole element to a hair under all of it, and a
// threshold of exactly 1 would never be met.
const whole = 0.98;

// How long each keystroke, each deleted letter and each pause takes: a
// person's typing, unhurried (the user, 2026-12-02: 55 ms a letter read as
// too quick), and how long the cursor then stays at the end of the line:
// its blinks and a moment more, so the last has ended on "off" before the
// typing is taken away. For the footer's heading the typing takes 4.1 s and
// the blink 0.9 s, 5.0 s in all: within the 5 s past which WCAG 2.2.2 wants
// a way to stop motion that starts by itself. Keep it there if the words
// or the pace change (a test adds it up).
export const timing = {
  type: 95,
  erase: 40,
  hold: 300,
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
// word): each time the whole element comes into view, readFirst after it
// does (the footer heading's ending since 2026-12-02, the user's pick:
// "works", "is tested", then "users can trust"). Until then the element
// shows its own words, so the first thing read is the line itself. Out of
// view before then, nothing plays; out of view while it types, the words
// are back at once. For an hour on 2026-12-02 it waited for the page to
// stand still instead, every scroll starting the wait again, and played
// once a visit; the user asked for it to start a while after the footer is
// reached, every time it is.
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

    // Told each time the words cross the threshold, coming or going. In view
    // means the whole of them, so the ratio is checked too: the
    // specification also reports an element as soon as its first pixel
    // shows, whatever the threshold (Chrome waits for the threshold), and
    // isIntersecting alone would take that sliver for in view.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        reset();
        if (entry.isIntersecting && entry.intersectionRatio >= whole) {
          timer = setTimeout(() => show(0), readFirst);
        }
      },
      { threshold: whole },
    );
    observer.observe(element);

    return () => {
      observer.disconnect();
      reset();
    };
  }, [ref, steps]);
};
