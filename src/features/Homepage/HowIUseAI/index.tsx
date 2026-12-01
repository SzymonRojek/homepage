import { SectionLabel } from "../Section";
import { howIUseAI } from "../howIUseAIData";
import {
  Block,
  Heading,
  Ledger,
  ColumnNames,
  Row,
  Lead,
  Agent,
  Me,
  PartName,
} from "./styled";

const { parts, items } = howIUseAI;
const [headingStart, headingEnd] = howIUseAI.heading.split(
  howIUseAI.headingHighlight,
);

// How I work with AI: the second section, after the testing method and
// before the side projects. The line that holds it together, then four rows,
// all open, nothing to press (since 2026-12-01; an accordion for a day, a
// table before): my part in a few words, what the tool does, what I do. The
// split is made by type alone: the agent speaks in the system's monospace,
// quieter, as the CI terminal in Projects does; I speak in the page's own
// face, larger and white. Each part carries its name for screen readers and
// phones; on wider screens the names stand once above the columns.
export const HowIUseAI = () => (
  <Block $band="ai" aria-labelledby="how-i-use-ai">
    <SectionLabel id="how-i-use-ai">{howIUseAI.title}</SectionLabel>
    <Heading as="p">
      {headingStart}
      <em>{howIUseAI.headingHighlight}</em>
      {headingEnd}
    </Heading>
    <Ledger>
      {/* For the eye only: every part below names itself. */}
      <ColumnNames aria-hidden="true" data-testid="how-i-use-ai-columns">
        <span />
        <span>{parts.agent}</span>
        <span>{parts.me}</span>
      </ColumnNames>
      {items.map(({ lead, agent, me }) => (
        <Row key={lead}>
          <Lead>{lead}</Lead>
          <Agent>
            {/* The space is for a screen reader and the page's text: the
                name is a block, so on screen it is a line of its own. */}
            <PartName>{parts.agent}</PartName> {agent}
          </Agent>
          <Me>
            <PartName>{parts.me}</PartName> {me}
          </Me>
        </Row>
      ))}
    </Ledger>
  </Block>
);
