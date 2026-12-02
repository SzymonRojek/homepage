import { useRef } from "react";
import { render, screen } from "@testing-library/react";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { scramble, useDecode } from "./useDecode";

describe("scramble", () => {
  const words = "Experience · Nov 2022 – Dec 2026";

  it("keeps the settled characters and the separators, and the length", () => {
    const shown = scramble(words, 10, () => 0);
    expect(shown.slice(0, 10)).toBe("Experience");
    expect(shown).toHaveLength(words.length);
    // Every letter and digit after them is a glyph; spaces, "·" and "–"
    // stay where they are.
    expect(shown.slice(10)).toBe(" · AAA AAAA – AAA AAAA");
  });

  it("is the words themselves once all have settled", () => {
    expect(scramble(words, words.length)).toBe(words);
  });
});

const Label = () => {
  const label = useRef<HTMLParagraphElement>(null);
  useDecode(label);
  return <p ref={label}>Test Engineer · Data QA</p>;
};

describe("useDecode", () => {
  // A browser that reports how much of the label is in view (all of it,
  // unless a test says otherwise) as soon as it is watched.
  const inView = ({ reducedMotion = false, ratio = 1 } = {}) => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(
          private report: (
            entries: { isIntersecting: boolean; intersectionRatio: number }[],
          ) => void,
        ) {}
        observe() {
          this.report([
            { isIntersecting: ratio > 0, intersectionRatio: ratio },
          ]);
        }
        disconnect() {}
      },
    );
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: reducedMotion && query.includes("reduce"),
    }));
  };

  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("draws glyphs over the words for a moment, then shows the words", () => {
    inView();
    render(<Label />);
    const label = screen.getByText("Test Engineer · Data QA");

    act(() => {
      vi.advanceTimersByTime(100);
    });
    // Part-way: glyphs drawn over the words, as many as the words, which
    // stay in the page for screen readers.
    const shown = label.getAttribute("data-shown");
    expect(shown).toHaveLength("Test Engineer · Data QA".length);
    expect(shown).not.toBe("Test Engineer · Data QA");
    expect(label).toHaveTextContent("Test Engineer · Data QA");

    // Calm, not a flicker: the glyphs hold for 70 ms before they change.
    act(() => {
      vi.advanceTimersByTime(30);
    });
    expect(label.getAttribute("data-shown")).toBe(shown);
    // 1.2 s in all, then the words alone.
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(label).toHaveAttribute("data-shown");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(label).not.toHaveAttribute("data-shown");
    expect(label).toHaveTextContent("Test Engineer · Data QA");
  });

  // The specification reports a label as soon as its first pixel shows,
  // whatever the threshold: a sliver at the window's bottom edge is not
  // in view.
  it("waits while less than half of it is in view", () => {
    inView({ ratio: 0.2 });
    render(<Label />);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText("Test Engineer · Data QA")).not.toHaveAttribute(
      "data-shown",
    );
  });

  it("does nothing with reduced motion", () => {
    inView({ reducedMotion: true });
    render(<Label />);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText("Test Engineer · Data QA")).not.toHaveAttribute(
      "data-shown",
    );
  });
});
