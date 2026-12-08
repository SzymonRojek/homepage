import { render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeDark, themeLight } from "../../../../core/App/theme";
import type { Screens as ScreensData } from "../projectsData";
import { Screens } from ".";

const screens: ScreensData = {
  desktopAlt: "The dashboard on a desktop",
  phoneAlt: "The dashboard on a phone",
  light: {
    desktop: { src: "desktop-light.webp", small: "desktop-light-820.webp" },
    phone: { src: "phone-light.webp", small: "phone-light-420.webp" },
  },
  dark: {
    desktop: { src: "desktop-dark.webp", small: "desktop-dark-820.webp" },
    phone: { src: "phone-dark.webp", small: "phone-dark-420.webp" },
  },
};

const renderIn = (theme: typeof themeLight) =>
  render(
    <ThemeProvider theme={theme}>
      <Screens screens={screens} />
    </ThemeProvider>,
  );

describe("Screens", () => {
  it("shows the app on a desktop and on a phone, each named", () => {
    renderIn(themeLight);

    expect(
      screen.getAllByRole("img").map((image) => image.getAttribute("alt")),
    ).toEqual(["The dashboard on a desktop", "The dashboard on a phone"]);
  });

  it("shows the light pair in the light theme", () => {
    renderIn(themeLight);

    const desktop = screen.getByAltText("The dashboard on a desktop");
    const phone = screen.getByAltText("The dashboard on a phone");
    expect(desktop).toHaveAttribute("src", "desktop-light.webp");
    expect(desktop).toHaveAttribute(
      "srcset",
      "desktop-light-820.webp 820w, desktop-light.webp 1600w",
    );
    expect(phone).toHaveAttribute("src", "phone-light.webp");
    expect(phone).toHaveAttribute(
      "srcset",
      "phone-light-420.webp 420w, phone-light.webp 780w",
    );
  });

  it("shows the dark pair in the dark theme", () => {
    renderIn(themeDark);

    expect(screen.getByAltText("The dashboard on a desktop")).toHaveAttribute(
      "src",
      "desktop-dark.webp",
    );
    expect(screen.getByAltText("The dashboard on a phone")).toHaveAttribute(
      "src",
      "phone-dark.webp",
    );
  });

  // Below the fold: fetched only as the card nears the screen, and sized
  // before they arrive, so nothing under them moves.
  it("loads lazily, with each picture's size written down", () => {
    renderIn(themeLight);

    const [desktop, phone] = screen.getAllByRole("img");
    for (const image of [desktop, phone]) {
      expect(image).toHaveAttribute("loading", "lazy");
      expect(image).toHaveAttribute("decoding", "async");
    }
    expect(desktop).toHaveAttribute("width", "1600");
    expect(desktop).toHaveAttribute("height", "1000");
    expect(phone).toHaveAttribute("width", "780");
    expect(phone).toHaveAttribute("height", "1688");
  });
});
