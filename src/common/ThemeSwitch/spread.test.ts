import { afterEach, describe, expect, it, vi } from "vitest";
import { reach, spread } from "./spread";

const button = () => {
  const element = document.createElement("button");
  element.getBoundingClientRect = () =>
    ({ left: 90, top: 40, width: 20, height: 20 }) as DOMRect;
  return element;
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  Reflect.deleteProperty(document, "startViewTransition");
});

describe("reach", () => {
  it("runs from the button's middle to the window's farthest corner", () => {
    expect(reach(100, 50, 400, 300)).toBe(Math.hypot(300, 250));
    expect(reach(390, 290, 400, 300)).toBe(Math.hypot(390, 290));
  });
});

// Two animation frames, as the browser gives them.
const frames = () =>
  new Promise((done) =>
    requestAnimationFrame(() => requestAnimationFrame(done)),
  );

describe("spread", () => {
  it("changes at once where the browser has no view transitions", () => {
    const change = vi.fn();
    spread(button(), change);

    expect(change).toHaveBeenCalledTimes(1);
  });

  // The whole page has to take the new theme in one frame: a transition
  // left on would fade part of the page behind the rest, and the browser's
  // picture of the new page would catch it part-way (the user, 2026-12-13).
  it("marks the document while the theme is applied, and frees it after", async () => {
    const marked = vi.fn(
      () => document.documentElement.dataset.themeChanging !== undefined,
    );

    spread(button(), () => marked());
    expect(marked).toHaveReturnedWith(true);

    await frames();
    expect(document.documentElement.dataset.themeChanging).toBeUndefined();
  });

  it("changes at once with reduced motion", () => {
    const startViewTransition = vi.fn();
    Object.defineProperty(document, "startViewTransition", {
      value: startViewTransition,
      configurable: true,
    });
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
    }));
    const change = vi.fn();
    spread(button(), change);

    expect(change).toHaveBeenCalledTimes(1);
    expect(startViewTransition).not.toHaveBeenCalled();
  });

  it("opens the new look as a circle from the button's middle", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: false }));
    vi.stubGlobal("innerWidth", 400);
    vi.stubGlobal("innerHeight", 300);
    const ready = Promise.resolve();
    const finished = Promise.resolve();
    Object.defineProperty(document, "startViewTransition", {
      value: vi.fn((update: () => void) => {
        update();
        return { ready, finished };
      }),
      configurable: true,
    });
    const animate = vi.fn();
    document.documentElement.animate = animate;
    const change = vi.fn();

    spread(button(), change);
    await ready;
    await finished;

    expect(change).toHaveBeenCalledTimes(1);
    // The mark goes once the circle has finished, not before: nothing under
    // it is left to fade.
    expect(document.documentElement.dataset.themeChanging).toBeUndefined();
    expect(animate).toHaveBeenCalledWith(
      {
        clipPath: [
          "circle(0px at 100px 50px)",
          `circle(${Math.hypot(300, 250)}px at 100px 50px)`,
        ],
      },
      expect.objectContaining({
        duration: 600,
        pseudoElement: "::view-transition-new(root)",
      }),
    );
  });
});
