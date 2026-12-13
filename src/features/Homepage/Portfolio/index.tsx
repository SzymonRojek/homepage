import { Projects } from "./Projects";
import { Section, SectionLabel } from "../Section";
import { projects } from "./projectsData";

// The section is the case study, and nothing else. It had a big line of its
// own, "Built in my own time / Tested on every push", until 2026-12-13, when
// the user moved it to the hub of the test strategy as that page's hero: the
// claim belongs where the building and the testing are shown. Its intro went
// the same day, into the hub's own opening text, which said the same thing;
// the test strategy's five pages are not listed here either, since the top
// bar's "Test strategy" panel and the list under the card lead to them.
export const Portfolio = () => (
  <Section aria-labelledby="projects">
    <SectionLabel id="projects">This site</SectionLabel>
    <Projects projects={projects} />
  </Section>
);
