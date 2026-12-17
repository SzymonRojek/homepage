import { render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import themeReducer from "../../../common/themeSlice";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import { profile } from "../profile";
import { email } from "../email";
import { Footer } from ".";

const renderFooter = () =>
  render(
    <Provider
      store={configureStore({
        reducer: { theme: themeReducer },
        preloadedState: { theme: { isDarkTheme: false, hasUserChoice: false } },
      })}
    >
      <ThemeProvider theme={themeLight}>
        <Footer />
      </ThemeProvider>
    </Provider>,
  );

describe("Footer", () => {
  it("offers the address to copy in the letter and LinkedIn below", () => {
    renderFooter();

    // A mailto: "Email me" button stood here until 2026-10-20: it did
    // nothing at all for a visitor with no mail app registered, and said so
    // to nobody. The address is now the button, and clicking it copies.
    expect(
      screen.getByRole("button", {
        name: "Copy my email address, sz.rojek@proton.me",
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "LinkedIn (opens in a new tab)" }),
    ).toHaveAttribute("href", profile.linkedinUrl);
    // The address is shown on purpose since 2026-10-21: it was in the
    // page's HTML inside the old mailto: anyway, so hiding it only stopped
    // people copying it when the mail app never opened.
    expect(screen.getByText(email)).toBeVisible();
  });

  it("reads like a letter: a question, then my note and one invite", () => {
    renderFooter();

    const heading = screen.getByRole("heading", {
      name: "Let’s ship something that users can trust",
    });
    expect(heading).toBeInTheDocument();
    // Its last words set apart, in the accent (since 2026-12-02), and never
    // anything else in the page: the typing is drawn over them.
    expect(heading.querySelector("em")).toHaveTextContent(/^users can trust$/);
    // "that" kept on the same line as the ending.
    expect(heading.querySelector("span")).toHaveTextContent(
      /^that users can trust$/,
    );
    expect(heading).not.toHaveTextContent(/doesn’t break/);
    // The invite ends the note, in the same paragraph.
    expect(
      screen.getByText(/^Communication matters most to me in a team/),
    ).toHaveTextContent(
      /If that sounds like your team, I’d like to hear from you\.$/,
    );
    expect(screen.getAllByRole("link", { name: /LinkedIn/ })).toHaveLength(1);
  });

  it("keeps to words: no photo, the hero shows it", () => {
    const { container } = renderFooter();

    expect(container.querySelector("img")).toBeNull();
    // The notice is his own wording, the reservation, his name and the
    // year (2026-12-17; "© year. All rights reserved." from 2026-11-10,
    // when the name was in the top bar and the hero alone). One template
    // literal, so the copy holds one text node and needs no separator.
    expect(screen.getByText(/All Rights/)).toHaveTextContent(
      /^All Rights © Szymon Rojek \d{4}$/,
    );
  });

  it("has a personal note about teamwork", () => {
    renderFooter();

    expect(
      screen.getByText(/Communication matters most to me in a team/),
    ).toHaveTextContent("mutual respect");
  });

  it("opens on its wave, before the letter", () => {
    renderFooter();

    const wave = screen.getByTestId("footer-wave");
    expect(
      wave.compareDocumentPosition(
        screen.getByRole("heading", {
          name: "Let’s ship something that users can trust",
        }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByRole("contentinfo")).toContainElement(wave);
  });

  it("has the theme switch after GitHub and LinkedIn, in the last line", () => {
    renderFooter();

    const socials = screen.getAllByRole("list").at(-1) as HTMLElement;
    const themeSwitch = screen.getByRole("button", { name: "Dark mode" });
    expect(themeSwitch).toHaveAttribute("aria-pressed", "false");
    expect(
      socials.compareDocumentPosition(themeSwitch) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  // The last line reads: the icons and the theme switch, the copyright,
  // then the link back to the top, whatever CSS does with the order at a
  // given width (on a phone the copyright is shown under the other two).
  it("ends the last line on a link back to the top, the copyright before it", () => {
    renderFooter();

    const copyright = screen.getByText(/^All Rights ©/);
    const themeSwitch = screen.getByRole("button", { name: "Dark mode" });
    const up = screen.getByRole("link", { name: "Back to top" });

    expect(up).toHaveAttribute("href", "#top");
    expect(
      themeSwitch.compareDocumentPosition(copyright) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      copyright.compareDocumentPosition(up) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("links to GitHub and LinkedIn profiles", () => {
    renderFooter();

    const socials = screen.getAllByRole("list").at(-1);
    expect(socials).toBeDefined();
    expect(
      within(socials as HTMLElement)
        .getAllByRole("link")
        .map((link) => link.getAttribute("title")),
    ).toEqual(["GitHub", "LinkedIn"]);
  });
});
