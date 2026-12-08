import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { trackState, useStageTrack } from "./useStageTrack";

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

// The hook in a browser-like page: a pipeline with the line and four
// stages, each stage's point inside it. jsdom lays nothing out, so the
// boxes and the line's offset parent are given by hand.
describe("useStageTrack", () => {
  const middles = [100, 300, 500, 700];
  let pipeline: HTMLDivElement;
  let rail: HTMLSpanElement;
  let points: HTMLSpanElement[];
  let reducedMotion: boolean;

  const box = (top: number, height: number) =>
    ({ top, height, bottom: top + height }) as DOMRect;
  // Places the column's top this far down a window 1000px tall.
  const placeAt = (top: number) => {
    pipeline.getBoundingClientRect = () => box(top, 800);
    pipeline
      .querySelectorAll<HTMLElement>("[data-stage]")
      .forEach((stage, index) => {
        stage.getBoundingClientRect = () => box(top + middles[index] - 50, 100);
      });
  };
  const showLine = (shown: boolean) =>
    Object.defineProperty(rail, "offsetParent", {
      configurable: true,
      get: () => (shown ? pipeline : null),
    });
  const lit = () => points.map((point) => point.dataset.lit);
  const track = (inARow: boolean | undefined) =>
    renderHook(() => useStageTrack({ current: pipeline }, inARow));

  beforeEach(() => {
    pipeline = document.createElement("div");
    rail = document.createElement("span");
    rail.setAttribute("data-rail", "");
    pipeline.append(rail);
    points = middles.map((_, index) => {
      const stage = document.createElement("div");
      stage.setAttribute("data-stage", "");
      const point = document.createElement("span");
      point.dataset.step = String(index);
      stage.append(point);
      pipeline.append(stage);
      return point;
    });
    document.body.append(pipeline);
    showLine(true);
    placeAt(200);
    reducedMotion = false;
    vi.stubGlobal("innerHeight", 1000);
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: reducedMotion })),
    );
    // Each scheduled frame runs at once.
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((callback: FrameRequestCallback) => {
        callback(0);
        return 1;
      }),
    );
  });

  afterEach(() => {
    pipeline.remove();
    vi.unstubAllGlobals();
  });

  it("places the dot and lights the points it has reached, in a column", () => {
    track(false);

    // The reading line, 600px down, is 400px into the column: half way.
    expect(pipeline.style.getPropertyValue("--track-p")).toBe("0.5000");
    expect(pipeline.style.getPropertyValue("--rail-top")).toBe("100px");
    expect(pipeline.style.getPropertyValue("--rail-length")).toBe("600px");
    expect(pipeline.style.getPropertyValue("--dot-y")).toBe("300px");
    expect(lit()).toEqual(["true", "true", "false", "false"]);
  });

  it("follows the scroll, and forgets everything once gone", () => {
    const { unmount } = track(false);

    placeAt(-400);
    window.dispatchEvent(new Event("scroll"));
    expect(pipeline.style.getPropertyValue("--track-p")).toBe("1.0000");
    expect(lit()).toEqual(["true", "true", "true", "true"]);

    unmount();
    expect(pipeline.getAttribute("style")).toBeFalsy();
    expect(lit()).toEqual([undefined, undefined, undefined, undefined]);
  });

  // The track stands full, every point lit, wherever the hook stays out.
  it.each([
    ["in a row", true, false],
    ["before the browser has said", undefined, false],
    ["with reduced motion", false, true],
  ])("does nothing %s", (_name, inARow, reduced) => {
    reducedMotion = reduced;
    track(inARow);

    expect(pipeline.getAttribute("style")).toBeFalsy();
    expect(lit()).toEqual([undefined, undefined, undefined, undefined]);
  });

  it("does nothing while the line is hidden", () => {
    showLine(false);
    track(false);

    expect(pipeline.getAttribute("style")).toBeFalsy();
    expect(lit()).toEqual([undefined, undefined, undefined, undefined]);
  });
});
