import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import {
  headlineSize,
  headlineWidth,
  inWindowWidth,
  photoHeight,
  photoWidth,
  photoRoom,
} from "./sizes";

const sizes = [headlineSize, headlineWidth, photoHeight, photoWidth];

// jsdom lays nothing out, so the headline's clamp is worked out by hand:
// the larger of two lines of the band's width, between a least and a most.
const lines = (bandWidth: number) => {
  const [least, phoneStart, phoneSlope, wideSlope, wideStart, most] =
    headlineSize.match(/[\d.]+/g)!.map(Number);
  const cqi = bandWidth / 100;

  return {
    least,
    most,
    phone: phoneStart + phoneSlope * cqi,
    wide: wideSlope * cqi + wideStart,
  };
};

const headlineAt = (bandWidth: number) => {
  const { least, most, phone, wide } = lines(bandWidth);

  return Math.min(most, Math.max(least, phone, wide));
};

// The photo's panel beside a headline of this size, from its two sums.
const photoAt = (bandWidth: number) => {
  const [start, perHeadline] = photoHeight.match(/[\d.]+/g)!.map(Number);
  const [ratio] = photoWidth.match(/[\d.]+/g)!.map(Number);
  const height = start + perHeadline * headlineAt(bandWidth);

  return { height, width: ratio * height };
};

describe("the hero's sizes", () => {
  it("follow the band's width where container queries work", () => {
    for (const size of sizes) {
      expect(size).toContain("cqi");
    }
  });

  // Safari before 16 drops every rule with cqi (issue #32).
  it("have a fallback in the window's width, the same sum otherwise", () => {
    for (const size of sizes) {
      const fallback = inWindowWidth(size);
      expect(fallback).not.toContain("cqi");
      expect(fallback.replaceAll("vw", "cqi")).toBe(size);
    }
    expect(inWindowWidth(headlineSize)).toBe(
      "clamp(28px, max(17.5px + 3.19vw, 4.51vw + 7.4px), 64px)",
    );
  });

  // One headline size under all of them, so they shrink together.
  it("are all sums of the headline's size", () => {
    expect(headlineWidth).toBe(`calc(10.8 * ${headlineSize})`);
    expect(photoHeight).toBe(`calc(120px + 3.5 * ${headlineSize})`);
    expect(photoWidth).toBe(`calc(0.9 * ${photoHeight})`);
    // The photo's column: the panel and the 15% kept clear on its right,
    // so the orange circle stays off the content's edge (2026-11-30).
    expect(photoRoom).toBe(`calc(${photoWidth} / 0.85)`);
  });
});

describe("the headline", () => {
  const { mobileMax } = themeLight.breakpoints;

  it("is the shape the sums here read: a clamp over two lines", () => {
    expect(headlineSize).toMatch(
      /^clamp\([\d.]+px, max\([\d.]+px \+ [\d.]+cqi, [\d.]+cqi \+ [\d.]+px\), [\d.]+px\)$/,
    );
  });

  it("is 29px on a 360px phone, 42px at 768px and 64px from about 1256px", () => {
    expect(headlineAt(360)).toBeCloseTo(29, 0);
    expect(headlineAt(768)).toBeCloseTo(42, 0);
    expect(headlineAt(1200)).toBeLessThan(64);
    expect(headlineAt(1256)).toBe(64);
    expect(headlineAt(2560)).toBe(64);
  });

  // The first line holds on phones, the second beside the photo; they cross
  // where the layout changes, so the size doesn't jump there.
  it("has no jump where the hero turns into two columns", () => {
    const { phone, wide } = lines(mobileMax + 1);
    const step = headlineAt(mobileMax + 1) - headlineAt(mobileMax);

    expect(Math.abs(wide - phone)).toBeLessThan(0.1);
    expect(step).toBeLessThan(0.1);
    expect(lines(360).phone).toBeGreaterThan(lines(360).wide);
    expect(lines(1200).wide).toBeGreaterThan(lines(1200).phone);
  });

  it("only ever shrinks as the window narrows", () => {
    for (let width = 321; width <= 1600; width += 1) {
      expect(headlineAt(width)).toBeGreaterThanOrEqual(headlineAt(width - 1));
    }
  });
});

describe("the photo's panel", () => {
  // Brought down on 2026-11-30 (it was 396px and 308px), when the roles
  // under the bio left the hero and the text beside the photo got shorter.
  it("is 344px tall beside the 64px headline and about 267px at 768px", () => {
    expect(photoAt(1440).height).toBe(344);
    expect(photoAt(768).height).toBeCloseTo(267, 0);
  });

  it("is a little taller than wide", () => {
    const { height, width } = photoAt(1440);

    expect(width / height).toBeCloseTo(0.9, 5);
    expect(Math.round(width)).toBe(310);
  });

  // The text beside it barely shrinks: only the headline follows the width.
  it("shrinks slower than the headline", () => {
    const headline = headlineAt(768) / headlineAt(1440);
    const photo = photoAt(768).height / photoAt(1440).height;

    expect(photo).toBeGreaterThan(headline);
    expect(photo).toBeLessThan(1);
  });
});
