import { fireEvent, render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import themeReducer from "../../../common/themeSlice";
import { themeLight } from "../../../core/App/theme";
import { TopBar } from ".";

const renderTopBar = () =>
  render(
    <Provider
      store={configureStore({
        reducer: { theme: themeReducer },
        preloadedState: { theme: { isDarkTheme: false, hasUserChoice: false } },
      })}
    >
      <ThemeProvider theme={themeLight}>
        <TopBar />
      </ThemeProvider>
    </Provider>,
  );

// The menu button is hidden on wide screens, which is all jsdom can see, and
// a hidden element has no accessible name; it is found by its aria-label.
describe("TopBar", () => {
  it("links to every main section in page order, then “Let’s talk”", () => {
    renderTopBar();

    const links = within(
      screen.getByRole("navigation", { name: "Sections" }),
    ).getAllByRole("link");
    expect(links.map(({ textContent }) => textContent)).toEqual([
      "How I test",
      "AI",
      "This site",
      "Experience",
      "Skills",
      "References",
      "Let’s talk",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#how-i-test",
      "#how-i-use-ai",
      "#projects",
      "#experience",
      "#skills",
      "#references",
      "#contact",
    ]);
  });

  it("has a way back to the top and “Let’s talk”, no theme switch", () => {
    renderTopBar();

    // My name alone as the wordmark, linking back to the top, with no job
    // title beside it.
    const brand = screen.getByRole("link", { name: /^Szymon Rojek/ });
    expect(brand).toHaveAttribute("href", "#top");
    expect(brand).toHaveAccessibleName("Szymon Rojek");
    expect(screen.getByRole("link", { name: "Let’s talk" })).toHaveAttribute(
      "href",
      "#contact",
    );
    // The theme switch is in the footer.
    expect(screen.queryByRole("button", { name: "Dark mode" })).toBeNull();
  });

  // The wordmark is a drawing of my name, "Szymon" over "Rojek", with the
  // long stroke of the y running down into the R. The link carries the name
  // and the drawing is hidden, so a screen reader hears it once.
  it("draws my name in two colours, still one name to a screen reader", () => {
    renderTopBar();

    const brand = screen.getByRole("link", { name: "Szymon Rojek" });
    expect(brand).toHaveAccessibleName("Szymon Rojek");
    // No words beside the drawing, which would be read a second time.
    expect(brand.textContent).toBe("");
    const drawings = brand.querySelectorAll("svg");
    expect(drawings).toHaveLength(1);
    expect(drawings[0]).toHaveAttribute("aria-hidden", "true");
    // Its own width and height give it its shape on the page: about twice
    // as wide as tall, the two words one over the other.
    expect(drawings[0]).toHaveAttribute("viewBox", "0 0 3964 1898");
    // Two shapes: "Szymon", which the styles colour by its class, then the
    // y's long stroke with "Rojek", in the link's own colour.
    const parts = Array.from(brand.querySelectorAll("svg > path"));
    expect(parts).toHaveLength(2);
    expect(parts[0]).toHaveClass("first-name");
    expect(parts[0]).not.toHaveAttribute("fill");
    expect(parts[1]).toHaveAttribute("fill", "currentColor");
  });

  it("keeps “Let’s talk” in the menu, after the links", () => {
    renderTopBar();

    const nav = screen.getByRole("navigation", { name: "Sections" });
    expect(nav).toHaveAttribute("id", "site-menu");
    const contact = within(nav).getByRole("link", { name: "Let’s talk" });
    const lastSection = within(nav).getByRole("link", { name: "References" });
    expect(
      lastSection.compareDocumentPosition(contact) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("closes the menu when “Let’s talk” is chosen", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.click(screen.getByRole("link", { name: "Let’s talk" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("opens and closes the menu with its button", () => {
    renderTopBar();

    const button = screen.getByLabelText("Menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveAttribute("aria-controls", "site-menu");
    expect(document.getElementById("site-menu")).toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the menu when a link is chosen", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.click(screen.getByRole("link", { name: "This site" }));

    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("closes the menu on Escape and gives focus back to the button", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    // jsdom ignores media queries, so the button keeps its wide-screen
    // display: none, and a hidden element can't take focus (jsdom 30.1.2+).
    // Show it as on a phone, where the menu is used.
    button.style.display = "grid";
    fireEvent.click(button);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });

  it("closes the menu on a click outside the bar, but not inside it", () => {
    renderTopBar();
    const button = screen.getByLabelText("Menu");
    fireEvent.click(button);

    fireEvent.pointerDown(screen.getByRole("navigation", { name: "Sections" }));
    expect(button).toHaveAttribute("aria-expanded", "true");

    fireEvent.pointerDown(document.body);
    expect(button).toHaveAttribute("aria-expanded", "false");
  });
});
