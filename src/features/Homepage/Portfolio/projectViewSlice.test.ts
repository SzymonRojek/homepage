import { describe, expect, it, vi } from "vitest";
import projectViewReducer, {
  openCaseStudy,
  openFromAddress,
  parseCaseStudyHash,
  selectOpenRepo,
  selectSide,
} from "./projectViewSlice";

// The real list holds this site alone since 2026-12-11, so a second case
// study with dashes in its repo name, as the next project's may have, keeps
// the parsing of such names tested.
vi.mock("./projectsData", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./projectsData")>();
  return {
    ...actual,
    projects: [
      ...actual.projects,
      { ...actual.projects[0], repo: "data-quality-checks" },
    ],
  };
});

const read = (state: ReturnType<typeof projectViewReducer>) => ({
  openRepo: selectOpenRepo({ projectView: state }),
  side: selectSide({ projectView: state }),
});

describe("projectViewSlice", () => {
  it("starts with every case study closed", () => {
    expect(read(projectViewReducer(undefined, { type: "init" }))).toEqual({
      openRepo: null,
      side: null,
    });
  });

  it("opens and closes a case study, forgetting any side", () => {
    const sided = projectViewReducer(
      undefined,
      openFromAddress({ openRepo: "data-quality-checks", side: "developer" }),
    );
    const opened = projectViewReducer(sided, openCaseStudy("homepage"));
    expect(read(opened)).toEqual({ openRepo: "homepage", side: null });

    const closed = projectViewReducer(opened, openCaseStudy(null));
    expect(read(closed)).toEqual({ openRepo: null, side: null });
  });

  it("an address typed while the page is open sets the case study and side", () => {
    const state = projectViewReducer(
      undefined,
      openFromAddress({ openRepo: "homepage", side: "developer" }),
    );

    expect(read(state)).toEqual({ openRepo: "homepage", side: "developer" });
  });
});

describe("parseCaseStudyHash", () => {
  it("opens the case study named in the address", () => {
    expect(parseCaseStudyHash("#case-study-homepage")).toEqual({
      openRepo: "homepage",
      side: null,
    });
  });

  it("also reads the column, even for a repo name with dashes", async () => {
    // With isolate: false another file may have loaded the real data first,
    // so import the slice afresh for the mock above to apply.
    vi.resetModules();
    const { parseCaseStudyHash: parse } = await import("./projectViewSlice");
    expect(parse("#case-study-data-quality-checks-developer")).toEqual({
      openRepo: "data-quality-checks",
      side: "developer",
    });
    expect(parse("#case-study-data-quality-checks")).toEqual({
      openRepo: "data-quality-checks",
      side: null,
    });
  });

  it("keeps everything closed for other addresses", () => {
    const closed = { openRepo: null, side: null };
    expect(parseCaseStudyHash("")).toEqual(closed);
    expect(parseCaseStudyHash("#projects")).toEqual(closed);
    expect(parseCaseStudyHash("#case-study-unknown")).toEqual(closed);
    expect(parseCaseStudyHash("#case-study-unknown-tester")).toEqual(closed);
    // A link to Talent Outreach, taken off the page on 2026-12-11, opens
    // the page with nothing open.
    expect(parseCaseStudyHash("#case-study-talent-outreach-developer")).toEqual(
      closed,
    );
  });

  // An address bar takes anything, and this is read as the page starts
  // (index.tsx): decoding "#%" throws, which used to stop the app loading.
  it("keeps everything closed for an address it cannot decode", () => {
    const closed = { openRepo: null, side: null };
    expect(parseCaseStudyHash("#%")).toEqual(closed);
    expect(parseCaseStudyHash("#case-study-%E0%A4")).toEqual(closed);
  });
});
