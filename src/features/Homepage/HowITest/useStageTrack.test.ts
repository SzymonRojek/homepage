import { describe, expect, it } from "vitest";
import { trackState } from "./useStageTrack";

describe("trackState", () => {
  describe("in a column", () => {
    // The cards' middles from the column's top.
    const middles = [100, 300, 500, 700];
    const column = (top: number) =>
      trackState({ windowHeight: 1000, top, middles });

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
          windowHeight: 1000,
          top: 0,
          middles: [50],
        }),
      ).toMatchObject({ progress: 1, reached: [true] });
    });
  });
});
