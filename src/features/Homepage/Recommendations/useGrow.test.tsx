import { useRef, useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGrow } from "./useGrow";

// jsdom lays nothing out, so the card says how tall it is: 100px closed,
// 300px open.
const Card = () => {
  const card = useRef<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const grow = useGrow(card, open);
  return (
    <div
      ref={(node) => {
        card.current = node;
        if (node) {
          node.getBoundingClientRect = () =>
            ({ height: node.dataset.open === "true" ? 300 : 100 }) as DOMRect;
        }
      }}
      data-testid="card"
      data-open={open}
    >
      <button
        type="button"
        onClick={() => {
          grow();
          setOpen(!open);
        }}
      >
        Toggle
      </button>
    </div>
  );
};

const card = () => screen.getByTestId("card");
const toggle = () => fireEvent.click(screen.getByRole("button"));
const transitionEnd = (propertyName = "height") => {
  const event = new Event("transitionend");
  Object.defineProperty(event, "propertyName", { value: propertyName });
  act(() => {
    card().dispatchEvent(event);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useGrow", () => {
  it("takes the card from its old height to its new one, then sets it free", () => {
    render(<Card />);

    toggle();
    // On its way to the new height, its content clipped as it grows.
    expect(card().style.height).toBe("300px");
    expect(card().style.overflow).toBe("hidden");
    expect(card().style.transition).toMatch(/^height 0\.35s/);
    // Another property ending changes nothing.
    transitionEnd("opacity");
    expect(card().style.height).toBe("300px");
    // Its own height arriving: back to its natural height.
    transitionEnd();
    expect(card().style.height).toBe("");
    expect(card().style.overflow).toBe("");
    expect(card().style.transition).toBe("");
  });

  it("shrinks back the same way", () => {
    render(<Card />);
    toggle();
    transitionEnd();

    toggle();
    expect(card().style.height).toBe("100px");
    transitionEnd();
    expect(card().style.height).toBe("");
  });

  it("sets the card free if the transition's end never comes", () => {
    render(<Card />);

    toggle();
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(card().style.height).toBe("");
  });

  it("waits for a height transition that still runs, paused in a hidden tab", () => {
    // A browser with transitions to report: one still running on height.
    class CSSTransition {
      transitionProperty = "height";
    }
    vi.stubGlobal("CSSTransition", CSSTransition);
    let running = [new CSSTransition()];
    render(<Card />);
    card().getAnimations = () => running as unknown as Animation[];

    toggle();
    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(card().style.height).toBe("300px");
    // Once it has stopped, the card is set free.
    running = [];
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(card().style.height).toBe("");
  });

  it("starts a second press from where the first stands, and lets it end", () => {
    render(<Card />);

    toggle();
    act(() => {
      vi.advanceTimersByTime(200);
    });
    // Pressed again part-way: it heads back to the closed height, and the
    // first change's own timer no longer ends anything.
    toggle();
    expect(card().style.height).toBe("100px");
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(card().style.height).toBe("100px");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(card().style.height).toBe("");
  });

  it("does nothing with reduced motion", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
    }));
    render(<Card />);

    toggle();
    expect(card().style.height).toBe("");
  });
});
