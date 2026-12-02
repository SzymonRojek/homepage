import { describe, expect, it } from "vitest";
import { trackState } from "./useStageTrack";

describe("trackState", () => {
  describe("in a row", () => {
    // The row's top against the window's top, in a window 1000px tall.
    const row = (top: number) =>
      trackState({
        inARow: true,
        windowHeight: 1000,
        top,
        middles: [0, 0, 0, 0],
      });

    it("waits at the first stage while the row is low in the window", () => {
      expect(row(950)).toEqual({
        progress: 0,
        reached: [true, false, false, false],
      });
    });

    it("lights each stage as the dot reaches it", () => {
      // Half way: past the second stage, short of the third.
      expect(row(620)).toEqual({
        progress: 0.5,
        reached: [true, true, false, false],
      });
    });

    it("reaches the last stage once the row's top is a third down the window", () => {
      expect(row(320)).toEqual({
        progress: 1,
        reached: [true, true, true, true],
      });
      expect(row(-500).progress).toBe(1);
    });
  });

  describe("in a column", () => {
    // The cards' middles from the column's top.
    const middles = [100, 300, 500, 700];
    const column = (top: number) =>
      trackState({ inARow: false, windowHeight: 1000, top, middles });

    it("runs its line from the first card's middle to the last one's", () => {
      expect(column(0)).toMatchObject({ railTop: 100, railLength: 600 });
    });

    it("follows the reading line, 60% down the window", () => {
      expect(column(800)).toMatchObject({
        progress: 0,
        reached: [true, false, false, false],
      });
      // The reading line at 400px into the column: past the second card's
      // middle, short of the third's.
      expect(column(200)).toMatchObject({
        progress: 0.5,
        reached: [true, true, false, false],
      });
      expect(column(-400)).toMatchObject({
        progress: 1,
        reached: [true, true, true, true],
      });
    });

    it("shows the track full when there is nowhere to go", () => {
      expect(
        trackState({
          inARow: false,
          windowHeight: 1000,
          top: 0,
          middles: [50],
        }),
      ).toMatchObject({ progress: 1, reached: [true] });
    });
  });
});
