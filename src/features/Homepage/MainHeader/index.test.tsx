import { render, screen, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider } from "styled-components";
import { describe, expect, it } from "vitest";
import { themeLight } from "../../../core/App/theme";
import projectViewReducer from "../Portfolio/projectViewSlice";
import { MainHeader } from ".";

const renderHeader = () =>
  render(
    <Provider
      store={configureStore({ reducer: { projectView: projectViewReducer } })}
    >
      <ThemeProvider theme={themeLight}>
        <MainHeader />
      </ThemeProvider>
    </Provider>,
  );

describe("MainHeader", () => {
  it("shows who I am and where I am, with no roles line", () => {
    renderHeader();

    // "Open to" over "Data QA and Test Automation roles" stood under the bio
    // until 2026-11-30, when the user had the block taken off the hero.
    expect(screen.queryByRole("term")).toBeNull();
    expect(screen.queryByRole("definition")).toBeNull();
    expect(screen.queryByText(/Test Automation roles/)).toBeNull();
    // Closing the hero since 2026-11-10: where I am, and that I would move,
    // the dot between them a span of its own, which gives way to a line
    // break on phones and tablets.
    const location = screen.getByText(/^Based in Hove, UK/);
    expect(location).toHaveTextContent(
      "Based in Hove, UK · Open to relocation",
    );
    expect(within(location).getByText("·")).toBeInTheDocument();
    // The day I can start closed the line until 2026-11-30, when the user
    // had it taken off.
    expect(screen.queryByText(/available from/i)).toBeNull();
    // Trimmed to those two facts: the right-to-work claim stays in the
    // README and is not on the page.
    expect(screen.queryByText(/right to work/i)).toBeNull();
    expect(
      screen.queryByRole("list", { name: "Right to work and relocation" }),
    ).toBeNull();
    expect(screen.queryByRole("list", { name: "Key facts" })).toBeNull();
    // The tagline is the h1, led by my name and title for screen readers and
    // search engines; "green" sits on its tilted block.
    const headline = screen.getByRole("heading", {
      level: 1,
      name: "Szymon Rojek, Test Engineer: I don’t stop at green",
    });
    expect(headline.querySelector("svg")).toBeNull();
    expect(screen.getByText("green").parentElement).toBe(headline);
    // Over it, the job and the field, back on 2026-12-01 at the user's word
    // (a title line stood there until 2026-11-29). Written in words, set in
    // capitals by CSS, so screen readers read the words.
    expect(headline.previousElementSibling).toHaveTextContent(
      "Test Engineer · Data QA",
    );
  });

  it("has no skill chips: the bio says it once", () => {
    renderHeader();

    expect(screen.queryByRole("list", { name: "Key skills" })).toBeNull();
    // Spelled out since 2026-11-30 ("4 years" before).
    expect(
      screen.getByText(/^Four years validating financial data/),
    ).toBeVisible();
  });

  it("has no link and no button: the top bar and the footer have them", () => {
    renderHeader();

    // Contact lives in the top bar and the footer. A link down to the
    // recommendations ("9 references from people I’ve worked with") stood
    // under the location from 2026-11-21 until 2026-11-30, when the user had
    // it taken off.
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByText(/references from people/i)).toBeNull();
    expect(
      screen.getByRole("img", { name: "Szymon Rojek" }),
    ).toBeInTheDocument();
  });
});
