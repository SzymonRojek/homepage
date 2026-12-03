import { act, useRef } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cursor, timing, typingFrames, useTypewriter } from "./useTypewriter";
import { profile } from "../features/Homepage/profile";

describe("typingFrames", () => {
  it("types each step, holds it, deletes it, then types the last words", () => {
    const texts = typingFrames(["works", "is tested"], "users can trust").map(
      ({ text }) => text,
    );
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

  it("types and blinks the footer's heading within 5 s, so it needs no stop button", () => {
    // WCAG 2.2.2 wants a way to stop motion that starts by itself and goes
    // on past 5 s: the footer's own words, typed, and the blink after them
    // end before then.
    const steps = profile.contactSteps;
    const last = profile.contactHighlight;
    const frames = typingFrames(steps, last);
    const typing = frames
      .filter(({ idle }) => !idle)
      .reduce((sum, { wait }) => sum + wait, 0);
    const stepLetters = steps.join("").length;
    expect(typing).toBe(
      (stepLetters + last.length) * timing.type +
        stepLetters * timing.erase +
        steps.length * (timing.hold + timing.gap),
    );
    expect(typing + cursor.blink * cursor.blinks).toBeLessThanOrEqual(5000);
    // Only the last frame blinks: the last words, typed in full, and the
    // typing goes only once the blinks have ended.
    expect(frames.filter(({ idle }) => idle)).toEqual([
      { text: last, wait: timing.rest, idle: true },
    ]);
    expect(timing.rest).toBeGreaterThan(cursor.blink * cursor.blinks);
  });
});

// The footer's own steps, "is tested" before "users can trust".
const steps = profile.contactSteps;
const first = steps[0];
const typingTime = typingFrames(steps, "users can trust")
  .filter(({ idle }) => !idle)
  .reduce((sum, { wait }) => sum + wait, 0);

const Heading = () => {
  const ending = useRef<HTMLElement>(null);
  useTypewriter(ending, steps);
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

  it("types over the words as soon as they begin to show, then leaves the words alone", () => {
    browser();
    render(<Heading />);

    // A sliver in view: the first letter at once, so the line appears being
    // typed and no whole line is shown first and then taken back.
    see(0.1);
    expect(ending()).toHaveAttribute("data-shown", first.slice(0, 1));
    pass((first.length - 1) * timing.type);
    expect(ending()).toHaveAttribute("data-shown", first);
    // The words themselves never change.
    expect(ending()).toHaveTextContent("users can trust");

    pass(typingTime - (first.length - 1) * timing.type);
    // Typed in full, the cursor blinking after it.
    expect(ending()).toHaveAttribute("data-shown", "users can trust");
    expect(ending()).toHaveAttribute("data-idle", "");
    pass(timing.rest);
    expect(ending()).not.toHaveAttribute("data-shown");
    expect(ending()).not.toHaveAttribute("data-idle");
    expect(ending()).toHaveTextContent("users can trust");
  });

  it("waits while the words are out of view", () => {
    browser();
    render(<Heading />);

    see(0);
    pass(10000);
    expect(ending()).not.toHaveAttribute("data-shown");
  });

  // Each time the footer is reached it plays again, and leaving while it
  // types puts the words back at once.
  it("puts the words back as they leave, and types again as they return", () => {
    browser();
    render(<Heading />);

    see(1);
    pass(1000);
    expect(ending()).toHaveAttribute("data-shown");
    see(0);
    expect(ending()).not.toHaveAttribute("data-shown");
    expect(ending()).not.toHaveAttribute("data-idle");
    pass(6000);
    expect(ending()).not.toHaveAttribute("data-shown");
    see(0.1);
    expect(ending()).toHaveAttribute("data-shown", first.slice(0, 1));
  });

  it("does nothing with reduced motion", () => {
    browser({ reducedMotion: true });
    render(<Heading />);

    pass(10000);
    expect(ending()).not.toHaveAttribute("data-shown");
  });
});
