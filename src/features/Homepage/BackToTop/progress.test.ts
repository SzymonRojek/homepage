import { describe, expect, it } from "vitest";
import { footerInView, scrollProgress } from "./progress";

describe("scrollProgress", () => {
  it("runs from 0 at the top to 1 at the very end of the page", () => {
    // A 3000px page in a 1000px window has 2000px to scroll.
    expect(scrollProgress(0, 3000, 1000)).toBe(0);
    expect(scrollProgress(500, 3000, 1000)).toBe(0.25);
    expect(scrollProgress(2000, 3000, 1000)).toBe(1);
  });

  it("stays within 0 and 1 when the browser overscrolls", () => {
    // A phone's rubber band reports positions past both ends.
    expect(scrollProgress(-80, 3000, 1000)).toBe(0);
    expect(scrollProgress(2080, 3000, 1000)).toBe(1);
  });

  it("is 0 for a page with nowhere to scroll", () => {
    expect(scrollProgress(0, 800, 1000)).toBe(0);
    expect(scrollProgress(0, 1000, 1000)).toBe(0);
  });
});

// The footer's top edge, counted from the top of a window 1000px tall.
describe("footerInView", () => {
  it("is false while the footer is still below the window", () => {
    expect(footerInView(1200, 1000)).toBe(false);
    expect(footerInView(1001, 1000)).toBe(false);
  });

  // Edge on edge, none of the footer shows yet.
  it("is false with its top edge exactly on the window's bottom edge", () => {
    expect(footerInView(1000, 1000)).toBe(false);
  });

  it("is true from the first pixel of it in the window", () => {
    expect(footerInView(999, 1000)).toBe(true);
  });

  it("is true with the footer well in the window, or reaching above it", () => {
    expect(footerInView(600, 1000)).toBe(true);
    expect(footerInView(0, 1000)).toBe(true);
    // A footer taller than a short window: its top is above the window's.
    expect(footerInView(-120, 1000)).toBe(true);
  });
});
