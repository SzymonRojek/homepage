import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../../core/App/theme";
import { Portrait } from ".";

const renderPortrait = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <Portrait src="photo.jpg" smallSrc="photo-460.jpg" name="Szymon Rojek" />
    </ThemeProvider>,
  );

describe("Portrait", () => {
  it("is one still image with my name: no slider, captions or links", () => {
    renderPortrait();

    const photo = screen.getByRole("img", { name: "Szymon Rojek" });
    expect(photo).toHaveAttribute("src", "photo.jpg");
    expect(photo).toHaveAttribute("alt", "Szymon Rojek");
    // The largest paint on the page: fetched first (Lighthouse's "LCP request
    // discovery").
    expect(photo).toHaveAttribute("fetchpriority", "high");
    // Half the size for phones, where the panel is at most about 270px tall
    // (Lighthouse's "Improve image delivery").
    expect(photo).toHaveAttribute(
      "srcset",
      "photo-460.jpg 460w, photo.jpg 920w",
    );
    // On phones the panel follows the screen's width; elsewhere it is at
    // most 344px tall, beside the 64px headline.
    expect(photo).toHaveAttribute(
      "sizes",
      `(max-width: ${themeLight.breakpoints.mobileMax}px) 46vw, 344px`,
    );
    expect(photo).toHaveAttribute("draggable", "false");
    expect(screen.getAllByRole("img")).toEqual([photo]);
    expect(screen.queryByRole("slider")).toBeNull();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryByText(/tester|codes/)).toBeNull();
  });

  // The duotone went with the dark hero on 2026-11-29: on a light band a
  // photo mapped to two colours and fading out would only look washed out.
  it("shows the photo in its own colours: no filter, mask or SVG", () => {
    const { container } = renderPortrait();

    expect(container.querySelector("svg, filter, feColorMatrix")).toBeNull();
    expect(container.querySelector("[id]")).toBeNull();

    const style = getComputedStyle(
      screen.getByRole("img", { name: "Szymon Rojek" }),
    );
    // Not set: jsdom reports an unset property as "" or as its initial
    // value, "none", depending on the property.
    const unset = ["", "none"];
    expect(unset).toContain(style.getPropertyValue("filter"));
    expect(unset).toContain(style.getPropertyValue("mask-image"));
    expect(unset).toContain(style.getPropertyValue("-webkit-mask-image"));
  });

  it("stands the photo on a panel, alone in it", () => {
    renderPortrait();

    const photo = screen.getByRole("img", { name: "Szymon Rojek" });
    const panel = photo.parentElement;
    expect(panel?.tagName).toBe("DIV");
    expect(panel?.children).toHaveLength(1);
    expect(panel).not.toHaveAttribute("aria-hidden");
  });

  it("puts two decorative circles behind the panel, hidden from screen readers", () => {
    const { container } = renderPortrait();

    // In the photo's frame, before the panel: the two circles, both empty
    // and hidden; the photo is the only image.
    const photo = screen.getByRole("img", { name: "Szymon Rojek" });
    const panel = photo.parentElement!;
    // The stage the panel and its circles stand on, in from the frame's
    // right edge.
    const frame = panel.parentElement!;
    const circles = container.querySelectorAll("[aria-hidden='true']");
    expect(circles).toHaveLength(2);
    expect(Array.from(frame.children)).toEqual([...circles, panel]);
    for (const circle of circles) {
      expect(circle.tagName).toBe("SPAN");
      expect(circle).toBeEmptyDOMElement();
    }
    // Two different ones: the large one over the corner, the small one at
    // the side.
    expect(circles[0].className).not.toBe(circles[1].className);
  });
});
