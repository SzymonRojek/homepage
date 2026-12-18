import { SectionLabel } from "../Section";
import { howIUseAI } from "../howIUseAIData";
import { Wave } from "../Wave";
import { deskPhoto } from "./deskPhoto";
import deskWide from "./desk-wide.jpg";
import deskPhone from "./desk-phone.jpg";
import { useTheme } from "styled-components";
import {
  Block,
  PhotoBand,
  Shot,
  Scrim,
  Inner,
  Heading,
  PhotoLead,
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
// before the side projects. Since 2026-12-18 it opens on the photograph of
// my two screens, which stood between the two sections as a strip of its
// own from 2026-12-15 (the user: the picture becomes this section's hero,
// the big line stands on it, and its bottom edge is a wave). The line that
// holds the section together is on the picture, then four rows, all open,
// nothing to press (since 2026-12-01; an accordion for a day, a table
// before): my part in a few words, what the tool does, what I do. The split
// is made by type alone: the agent speaks in the system's monospace,
// quieter, as the CI terminal in Projects does; I speak in the page's own
// face, larger and white. Each part carries its name for screen readers and
// phones; on wider screens the names stand once above the columns.
export const HowIUseAI = () => {
  const theme = useTheme();

  return (
    <Block $band="ai" aria-labelledby="how-i-use-ai">
      <SectionLabel id="how-i-use-ai">{howIUseAI.title}</SectionLabel>
      <PhotoBand>
        <picture>
          <source
            media={`(max-width: ${theme.breakpoints.mobileMax}px)`}
            srcSet={deskPhone}
          />
          {/* Below the fold on every screen, so it waits its turn: the hero's
            photograph and the fonts come first. Its own proportions are on
            the element, so the band keeps its room while it is on its
            way. */}
          <Shot
            src={deskWide}
            alt={deskPhoto.alt}
            loading="lazy"
            decoding="async"
            width={1216}
            height={830}
            draggable={false}
          />
        </picture>
        <Scrim aria-hidden="true" />
        <Inner>
          <Heading as="p">
            {headingStart}
            <em>{howIUseAI.headingHighlight}</em>
            {headingEnd}
          </Heading>
          <PhotoLead>{howIUseAI.lead}</PhotoLead>
        </Inner>
        {/* The band ends in a swell rather than a straight edge, as the two
          photographs that open a page do: the picture runs on behind it and
          the section's own colour, which the rows stand on, rises into
          it. */}
        <Wave at="aiPhoto" />
      </PhotoBand>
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
};
