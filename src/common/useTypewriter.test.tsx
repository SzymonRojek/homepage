import { act, useRef } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cursor,
  readFirst,
  timing,
  typingFrames,
  useTypewriter,
} from "./useTypewriter";

describe("typingFrames", () => {
  const frames = typingFrames(["works", "is tested"], "users can trust");
  const texts = frames.map(({ text }) => text);

  it("types each step, holds it, deletes it, then types the last words", () => {
    expect(texts.slice(0, 6)).toEqual([
      "w",
      "wo",
      "wor",
      "work",
      "works",
      "works",
    ]);
    // Deleted letter by letter to nothing before the next.
    expect(texts.slice(6, 12)).toEqual(["work", "wor", "wo", "w", "", ""]);
    expect(texts).toContain("is tested");
    expect(texts.at(-1)).toBe("users can trust");
  });

  it("types and blinks within 5 s in all, so it needs no stop button", () => {
    // WCAG 2.2.2 wants a way to stop motion that starts by itself and goes
    // on past 5 s: the typing and the blink after it end before then.
    const typing = frames
      .filter(({ idle }) => !idle)
      .reduce((sum, { wait }) => sum + wait, 0);
    expect(typing).toBe(
      (5 + 9 + 15) * timing.type +
        (5 + 9) * timing.erase +
        2 * (timing.hold + timing.gap),
    );
    expect(typing + cursor.blink * cursor.blinks).toBeLessThanOrEqual(5000);
    // Only the last frame blinks: the last words, typed in full, and the
    // typing goes only once the blinks have ended.
    expect(frames.filter(({ idle }) => idle)).toEqual([
      { text: "users can trust", wait: timing.rest, idle: true },
    ]);
    expect(timing.rest).toBeGreaterThan(cursor.blink * cursor.blinks);
  });
});

const Heading = () => {
  const ending = useRef<HTMLElement>(null);
  useTypewriter(ending, ["works", "is tested"]);
  return (
    <h2>
      Let’s ship something that <em ref={ending}>users can trust</em>
    </h2>
  );
};

describe("useTypewriter", () => {
  // A browser the test moves: see() reports how much of the words is in
  // view, as an observer does whenever that crosses its threshold, until
  // the observer is disconnected.
  let see: (ratio: number) => void;
  const browser = ({ reducedMotion = false } = {}) => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private watching = true;
        constructor(
          report: (
            entries: { isIntersecting: boolean; intersectionRatio: number }[],
          ) => void,
        ) {
          see = (ratio) => {
            if (this.watching) {
              report([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]);
            }
          };
        }
        observe() {}
        disconnect() {
          this.watching = false;
        }
      },
    );
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: reducedMotion && query.includes("reduce"),
    }));
  };
  const pass = (time: number) =>
    act(() => {
      vi.advanceTimersByTime(time);
    });
  const scroll = () => window.dispatchEvent(new Event("scroll"));
  const ending = () => screen.getByText("users can trust");

  beforeEach(() => {
    vi.useFakeTimers();
    see = () => {
      throw new Error("Nothing is watching the words");
    };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("leaves the line to be read, then types over the words, then leaves the words alone", () => {
    browser();
    render(<Heading />);

    // In view, the line stays as it is while it is read.
    see(1);
    pass(readFirst - 1);
    expect(ending()).not.toHaveAttribute("data-shown");
    // Then the first letter of the first step.
    pass(1);
    expect(ending()).toHaveAttribute("data-shown", "w");
    pass(4 * timing.type);
    expect(ending()).toHaveAttribute("data-shown", "works");
    // The words themselves never change.
    expect(ending()).toHaveTextContent("users can trust");

    pass(4300);
    // Typed in full, the cursor blinking after it.
    expect(ending()).toHaveAttribute("data-shown", "users can trust");
    expect(ending()).toHaveAttribute("data-idle", "");
    pass(timing.rest);
    expect(ending()).not.toHaveAttribute("data-shown");
    expect(ending()).not.toHaveAttribute("data-idle");
    expect(ending()).toHaveTextContent("users can trust");
  });

  // It counts from the moment the words come into view, not from the moment
  // the page stops: a visitor still scrolling about the footer sees it
  // start all the same (the user, 2026-12-02).
  it("starts readFirst after the words come into view, however the page moves meanwhile", () => {
    browser();
    render(<Heading />);

    see(1);
    pass(readFirst - 500);
    scroll();
    pass(499);
    expect(ending()).not.toHaveAttribute("data-shown");
    pass(1);
    expect(ending()).toHaveAttribute("data-shown", "w");
  });

  it("does not play while the words are out of view, and waits anew when they return", () => {
    browser();
    render(<Heading />);

    see(1);
    pass(readFirst - 500);
    // Part of the words scrolled out of the window.
    see(0.5);
    pass(5000);
    expect(ending()).not.toHaveAttribute("data-shown");
    see(1);
    pass(readFirst - 1);
    expect(ending()).not.toHaveAttribute("data-shown");
    pass(1);
    expect(ending()).toHaveAttribute("data-shown", "w");
  });

  // The specification reports an element as soon as its first pixel shows,
  // whatever the threshold.
  it("waits for the whole of the words, not a sliver of them", () => {
    browser();
    render(<Heading />);

    see(0.1);
    pass(readFirst + 5000);
    expect(ending()).not.toHaveAttribute("data-shown");
  });

  // Each time the footer is reached it plays again, and leaving while it
  // types puts the words back at once.
  it("plays again each time the words come back into view", () => {
    browser();
    render(<Heading />);

    see(1);
    pass(readFirst + 1000);
    expect(ending()).toHaveAttribute("data-shown");
    see(0);
    expect(ending()).not.toHaveAttribute("data-shown");
    expect(ending()).not.toHaveAttribute("data-idle");
    pass(6000);
    expect(ending()).not.toHaveAttribute("data-shown");
    see(1);
    pass(readFirst);
    expect(ending()).toHaveAttribute("data-shown", "w");
  });

  it("does nothing with reduced motion", () => {
    browser({ reducedMotion: true });
    render(<Heading />);

    pass(readFirst + 6000);
    expect(ending()).not.toHaveAttribute("data-shown");
  });
});
