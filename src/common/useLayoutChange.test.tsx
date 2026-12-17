import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { themeLight } from "../core/App/theme";
import { useLayoutChange } from "./useLayoutChange";

type Listener = () => void;

const mockMatchMedia = () => {
  const queries: string[] = [];
  const listeners: Listener[] = [];
  const removeEventListener = vi.fn();
  const matchMedia = vi.fn((query: string) => {
    queries.push(query);
    return {
      addEventListener: vi.fn((_type: string, onChange: Listener) => {
        listeners.push(onChange);
      }),
      removeEventListener,
    };
  });
  vi.stubGlobal("matchMedia", matchMedia);

  // One of the three widths is crossed: the browser tells every query
  // whose answer changed, which here is the one being crossed.
  const cross = () => act(() => listeners[0]?.());

  return { matchMedia, queries, removeEventListener, cross };
};

// The mark is lifted two frames on, once the new shape has been painted.
// The hook's callbacks are registered before these, so by the time the
// second of these runs the hook's second has already run.
const twoFrames = () =>
  act(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );

const mark = () => document.documentElement.dataset.layoutChanging;

describe("useLayoutChange", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete document.documentElement.dataset.layoutChanging;
  });

  // The browser starts whatever transition a media query's change brings
  // with it, exactly as a click does, so the phone menu's closing state -
  // whose visibility waits for the block to roll up - left a shut menu
  // standing open across the page as the hamburger arrived.
  it("turns every transition off while the layout changes width", async () => {
    const { cross } = mockMatchMedia();
    renderHook(() => useLayoutChange());
    expect(mark()).toBeUndefined();

    cross();
    expect(mark()).toBe("");

    await twoFrames();
    expect(mark()).toBeUndefined();
  });

  it("watches the three widths where the page changes shape", () => {
    const { queries } = mockMatchMedia();

    renderHook(() => useLayoutChange());

    expect(queries).toEqual(
      Object.values(themeLight.breakpoints).map(
        (width) => `(max-width: ${width}px)`,
      ),
    );
  });

  it("stops listening on unmount and leaves no mark behind", () => {
    const { removeEventListener, cross } = mockMatchMedia();
    const { unmount } = renderHook(() => useLayoutChange());
    cross();

    unmount();

    expect(mark()).toBeUndefined();
    expect(removeEventListener).toHaveBeenCalledTimes(
      Object.keys(themeLight.breakpoints).length,
    );
  });

  // A browser that refuses: nothing before React draws may throw.
  it("does nothing where matchMedia is not supported", () => {
    vi.stubGlobal("matchMedia", undefined);

    expect(() => renderHook(() => useLayoutChange())).not.toThrow();
    expect(mark()).toBeUndefined();
  });
});
