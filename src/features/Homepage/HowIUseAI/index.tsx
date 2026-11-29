import { SectionLabel } from "../Section";
import { howIUseAI } from "../howIUseAIData";
import {
  Block,
  Heading,
  Columns,
  ColumnName,
  AgentCell,
  MeCell,
  MeText,
  MeLead,
  Caption,
} from "./styled";

const { columns } = howIUseAI;
const [headingStart, headingEnd] = howIUseAI.heading.split(
  howIUseAI.headingHighlight,
);

// How I work with AI: the second section, after the testing method and
// before the side projects. The line that holds it together, then two
// columns, what the tool does against what I do, so the division of labour
// is shown instead of claimed. A real table, so screen readers pair each
// cell with its column.
export const HowIUseAI = () => (
  <Block $band="ai" aria-labelledby="how-i-use-ai">
    <SectionLabel id="how-i-use-ai">{howIUseAI.title}</SectionLabel>
    <Heading as="p">
      {headingStart}
      <em>{howIUseAI.headingHighlight}</em>
      {headingEnd}
    </Heading>
    <Columns role="table">
      <Caption>What the agent does, and what I do</Caption>
      <thead>
        <tr role="row">
          <ColumnName role="columnheader" scope="col">
            {columns.agent}
          </ColumnName>
          <ColumnName role="columnheader" scope="col">
            {columns.me}
          </ColumnName>
        </tr>
      </thead>
      <tbody>
        {howIUseAI.rows.map(({ agent, lead, me }) => (
          <tr key={me} role="row">
            <AgentCell role="cell" data-column={columns.agent}>
              {agent}
            </AgentCell>
            <MeCell role="cell" data-column={columns.me}>
              <MeText>
                {/* The space is for a screen reader and the page's text: the
                    lead is a block, so on screen it is a line of its own. */}
                <MeLead>{lead}</MeLead> {me}
              </MeText>
            </MeCell>
          </tr>
        ))}
      </tbody>
    </Columns>
  </Block>
);
