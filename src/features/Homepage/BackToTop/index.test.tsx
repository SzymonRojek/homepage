import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { afterEach, describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { footerId } from "../Footer/ids";
import { showAfter } from "./progress";
import { BackToTop } from ".";

const renderButton = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <BackToTop />
    </ThemeProvider>,
  );

// jsdom lays nothing out, so the page's sizes and position are given.
const setPage = (scrollY: number, pageHeight: number, windowHeight: number) => {
  Object.defineProperty(window, "scrollY", {
    value: scrollY,
    configurable: true,
  });
  Object.defineProperty(window, "innerHeight", {
    value: windowHeight,
    configurable: true,
  });
  Object.defineProperty(document.documentElement, "scrollHeight", {
    value: pageHeight,
    configurable: true,
  });
};

// A footer in the page, its top edge this far down the window; the place
// can be moved, as a scroll moves it.
const addFooter = (top: number) => {
  const place = { top };
  const footer = document.createElement("footer");
  footer.id = footerId;
  footer.getBoundingClientRect = () => ({ top: place.top }) as DOMRect;
  document.body.append(footer);

  return place;
};

// The page scrolls to here, in a window 1000px tall.
const scrollPageTo = (scrollY: number) => {
  setPage(scrollY, 3000, 1000);
  fireEvent.scroll(window);
};

// Hidden, it has no accessible name, so it is found by its label.
const expectHidden = async () => {
  const link = screen.getByLabelText("Back to top");
  await waitFor(() => expect(link).toHaveAttribute("aria-hidden", "true"));
  expect(link).toHaveAttribute("tabindex", "-1");
  expect(screen.queryByRole("link", { name: "Back to top" })).toBeNull();
};

const expectShown = async () => {
  const link = await screen.findByRole("link", { name: "Back to top" });
  expect(link).not.toHaveAttribute("aria-hidden");
  expect(link).not.toHaveAttribute("tabindex");
};

// The ring's filled part: the circle that carries a dash offset.
const ring = (link: HTMLElement) =>
  link.querySelectorAll("circle")[1] as SVGCircleElement;

describe("BackToTop", () => {
  afterEach(() => {
    setPage(0, 0, 768);
    document.getElementById(footerId)?.remove();
  });

  it("is hidden at the top of the page, from the keyboard too", async () => {
    setPage(0, 3000, 1000);
    renderButton();

    // In the page, so the build's copy and the browser agree, but hidden: a
    // hidden element has no accessible name, so it is found by its label.
    const link = screen.getByLabelText("Back to top");
    await waitFor(() => expect(ring(link).style.strokeDashoffset).toBe("100"));
    expect(link).toHaveAttribute("aria-hidden", "true");
    expect(link).toHaveAttribute("tabindex", "-1");
    expect(screen.queryByRole("link", { name: "Back to top" })).toBeNull();
  });

  it("appears once the page has moved, as a link to the top", async () => {
    setPage(500, 3000, 1000);
    renderButton();

    const link = await screen.findByRole("link", { name: "Back to top" });
    expect(link).not.toHaveAttribute("aria-hidden");
    expect(link).not.toHaveAttribute("tabindex");
    expect(link).toHaveAttribute("href", "#top");
    // The ring and the arrow are decoration: the name is the label alone.
    expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("fills its ring with the share of the page already scrolled", async () => {
    setPage(500, 3000, 1000);
    renderButton();

    const link = await screen.findByRole("link", { name: "Back to top" });
    // A quarter of the way down: a quarter of the ring is drawn.
    expect(ring(link).style.strokeDashoffset).toBe("75");

    setPage(2000, 3000, 1000);
    fireEvent.scroll(window);
    await waitFor(() => expect(ring(link).style.strokeDashoffset).toBe("0"));
  });

  it("hides again back at the top", async () => {
    setPage(500, 3000, 1000);
    renderButton();
    await screen.findByRole("link", { name: "Back to top" });

    setPage(0, 3000, 1000);
    fireEvent.scroll(window);
    await waitFor(() =>
      expect(screen.queryByRole("link", { name: "Back to top" })).toBeNull(),
    );
  });

  it("is never shown at or under the distance it waits for", async () => {
    setPage(showAfter, 3000, 1000);
    renderButton();

    // The ring is drawn, so the first check has run, and the link is still
    // hidden: the page has to move further than that.
    const link = screen.getByLabelText("Back to top");
    await waitFor(() => expect(ring(link).style.strokeDashoffset).not.toBe(""));
    await expectHidden();

    scrollPageTo(showAfter + 1);
    await expectShown();
  });

  it("is shown on a page with no footer", async () => {
    setPage(2000, 3000, 1000);
    renderButton();

    expect(document.getElementById(footerId)).toBeNull();
    await expectShown();
  });

  // Hidden whenever any of the footer is in the window (the user,
  // 2026-11-30): it used to rest above the footer there.
  describe("near the footer", () => {
    it("is shown while the footer is still below the window", async () => {
      addFooter(1200);
      setPage(500, 3000, 1000);
      renderButton();

      await expectShown();
    });

    it("stays shown with the footer's top on the window's bottom edge", async () => {
      addFooter(1000);
      setPage(500, 3000, 1000);
      renderButton();

      await expectShown();
    });

    it("is hidden on a page that opens with the footer in the window", async () => {
      addFooter(600);
      setPage(2000, 3000, 1000);
      renderButton();

      const link = screen.getByLabelText("Back to top");
      // The first check has run: the ring is full, and the link still hidden.
      await waitFor(() => expect(ring(link).style.strokeDashoffset).toBe("0"));
      await expectHidden();
    });

    it("hides as the footer comes into the window, and comes back as it leaves", async () => {
      const footer = addFooter(1200);
      setPage(1500, 3000, 1000);
      renderButton();
      await expectShown();

      // The page scrolls on: the first pixel of the footer is in the window.
      footer.top = 999;
      scrollPageTo(1701);
      await expectHidden();

      // The end of the page, the whole footer in sight: the ring is still
      // drawn, full, behind the hidden link.
      footer.top = 600;
      scrollPageTo(2000);
      const link = screen.getByLabelText("Back to top");
      await waitFor(() => expect(ring(link).style.strokeDashoffset).toBe("0"));
      await expectHidden();

      // Back up past it.
      footer.top = 1000;
      scrollPageTo(1700);
      await expectShown();
    });
  });
});
