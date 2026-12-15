import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { DeskPhoto } from ".";
import { deskPhoto } from "./deskPhoto";
import { wideCut } from "./styled";

const renderPhoto = () =>
  render(
    <ThemeProvider theme={themeLight}>
      <DeskPhoto />
    </ThemeProvider>,
  );

describe("DeskPhoto", () => {
  it("is one photograph, named for a screen reader and held back until it is reached", () => {
    renderPhoto();

    const shot = screen.getByRole("img", { name: deskPhoto.alt });
    // Below the fold on every screen, so the hero's photo and the fonts
    // come first.
    expect(shot).toHaveAttribute("loading", "lazy");
    expect(shot).toHaveAttribute("decoding", "async");
    // Its shape is written on it, so the strip keeps its room while the
    // picture is still on its way.
    expect(shot).toHaveAttribute("width", String(wideCut.width));
    expect(shot).toHaveAttribute("height", String(wideCut.height));
    expect(screen.getAllByRole("img")).toEqual([shot]);
  });

  it("gives a phone a cut of its own, under the same name", () => {
    const { container } = renderPhoto();

    const cuts = container.querySelectorAll("picture source");
    expect(cuts).toHaveLength(1);
    expect(cuts[0]).toHaveAttribute(
      "media",
      `(max-width: ${themeLight.breakpoints.mobileMax}px)`,
    );
    expect(cuts[0].getAttribute("srcset")).toMatch(/desk-phone/);
    expect(screen.getByRole("img").getAttribute("src")).toMatch(/desk-wide/);
  });

  // A duotone in the page's two colours was built first, on 2026-12-15, and
  // dropped the same day at the user's word: the photograph keeps its own
  // colours. Nothing lies over it and nothing filters it.
  it("shows the photograph in its own colours: no layer over it, no filter, no SVG", () => {
    const { container } = renderPhoto();

    const strip = container.firstElementChild;
    expect(strip?.children).toHaveLength(1);
    expect(strip?.querySelector("picture")).not.toBeNull();
    expect(
      container.querySelector("span, svg, filter, feColorMatrix"),
    ).toBeNull();
  });

  // No caption, no heading, no link: the section over it says how I test,
  // and the photograph shows it.
  it("carries no words of its own", () => {
    renderPhoto();

    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryAllByRole("heading")).toHaveLength(0);
    expect(screen.queryAllByRole("figure")).toHaveLength(0);
  });
});
