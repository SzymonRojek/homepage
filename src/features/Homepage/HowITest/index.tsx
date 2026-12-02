import { useEffect, useRef, useState } from "react";
import { useTheme } from "styled-components";
import { SectionLabel } from "../Section";
import { howITest, type TestingStage } from "../howITestData";
import { useStageTrack } from "./useStageTrack";
import AuditIcon from "./icons/audit.svg?react";
import DesignIcon from "./icons/design.svg?react";
import ReconcileIcon from "./icons/reconcile.svg?react";
import DiagnoseIcon from "./icons/diagnose.svg?react";
import {
  Block,
  Story,
  StoryTitle,
  StoryText,
  Pipeline,
  Track,
  TrackLine,
  TrackFill,
  TrackPoint,
  TrackDot,
  Rail,
  RailDot,
  RailPoint,
  Stage,
  StageHeading,
  StageButton,
  StageNumber,
  StagePhase,
  StageTitle,
  StageMotto,
  StageIcon,
  StageState,
  StageChevron,
  Panel,
  Checks,
  Aside,
  Note,
  NoteLabel,
  Tools,
} from "./styled";

const { story, stages } = howITest;

const icons: Record<TestingStage["icon"], typeof AuditIcon> = {
  audit: AuditIcon,
  design: DesignIcon,
  reconcile: ReconcileIcon,
  diagnose: DiagnoseIcon,
};
const [titleStart, titleEnd] = story.title.split(story.highlight);

// The stage's place as two digits, from "00".
const stageNumber = (index: number) => String(index).padStart(2, "0");
const buttonId = (index: number) => `how-i-test-stage-${stageNumber(index)}`;
const panelId = (index: number) => `how-i-test-panel-${stageNumber(index)}`;

// Whether the stages stand in a row: undefined until the browser is asked,
// which the build cannot do, so the build's copy and the first render agree.
const useStagesInARow = () => {
  const theme = useTheme();
  const [inARow, setInARow] = useState<boolean>();

  useEffect(() => {
    const media = window.matchMedia?.(
      `(min-width: ${theme.breakpoints.tabletVerticalMax + 1}px)`,
    );
    if (!media) return;
    const update = () => setInARow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [theme.breakpoints.tabletVerticalMax]);

  return inARow;
};

// Professional evidence, first on the page, on the page's own colour: my
// story first, as what only I can say (the section's heading is for screen
// readers only), then the method as a pipeline of four stages, an accordion.
// Each stage's details follow its button in the page. In a row (from
// 992px), CSS lays the four buttons side by side and the details under the
// row, all four in one cell, so nothing below moves when another opens; one
// stage is always open, the first on load. In a column, every stage starts
// closed, and a tap opens its details right under it or closes them again.
// Every stage's details stay in the page, the closed ones hidden by CSS, so
// search engines and the build's copy have all four.
//
// The build cannot know the width, so until the browser says (or the
// visitor chooses), the pipeline is "unsettled" and CSS alone opens the
// first stage in a row and none in a column; the browser then takes over
// with what CSS already shows, so nothing moves on load.
export const HowITest = () => {
  const inARow = useStagesInARow();
  // undefined: no choice yet; null: closed by the visitor (in a column).
  const [chosen, setChosen] = useState<number | null>();
  const open = inARow ? (chosen ?? 0) : (chosen ?? null);
  const settled = inARow !== undefined || chosen !== undefined;

  const toggle = (index: number) =>
    setChosen(index === open && !inARow ? null : index);

  // The track over the stages (since 2026-12-02): a line with a point for
  // each stage and a dot that travels along it as the page scrolls, over
  // the row, or down the left margin in a column. Decoration: the order of
  // the page gives the stages' order.
  const pipeline = useRef<HTMLDivElement>(null);
  useStageTrack(pipeline, inARow);

  return (
    <Block $band="story" aria-labelledby="how-i-test">
      <SectionLabel id="how-i-test">{howITest.title}</SectionLabel>
      <Story aria-labelledby="how-i-test-story">
        <StoryTitle id="how-i-test-story">
          {titleStart}
          <em>{story.highlight}</em>
          {titleEnd}
        </StoryTitle>
        <StoryText>
          {story.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </StoryText>
      </Story>
      <Pipeline ref={pipeline} data-settled={settled}>
        <Track data-track aria-hidden="true">
          <TrackLine />
          <TrackFill />
          {stages.map(({ title }, index) => (
            <TrackPoint
              key={title}
              data-step={index}
              data-testid="stage-point"
              style={{ left: `${(index / (stages.length - 1)) * 100}%` }}
            />
          ))}
          <TrackDot />
        </Track>
        <Rail aria-hidden="true">
          <RailDot />
        </Rail>
        {stages.map(
          ({ phase, title, motto, checks, catches, tools, icon }, index) => {
            const isOpen = index === open;
            const isFirst = index === 0;
            const Icon = icons[icon];
            return (
              <Stage
                key={title}
                data-stage={index}
                data-open={isOpen}
                data-first={isFirst}
              >
                <RailPoint
                  data-step={index}
                  data-testid="stage-point"
                  aria-hidden="true"
                />
                <StageHeading>
                  {/* In a row one stage is always open, so the open one
                    cannot be closed: aria-disabled says so, as the WAI-ARIA
                    accordion pattern asks. Named by its own words (Label in
                    Name); the number and the state are for the eye, since
                    aria-expanded says whether it is open. */}
                  <StageButton
                    type="button"
                    id={buttonId(index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId(index)}
                    aria-disabled={isOpen && inARow ? true : undefined}
                    data-open={isOpen}
                    data-first={isFirst}
                    onClick={() => toggle(index)}
                  >
                    <StageNumber aria-hidden="true">
                      {stageNumber(index)}
                    </StageNumber>
                    <StageIcon aria-hidden="true">
                      <Icon focusable="false" />
                    </StageIcon>
                    <StagePhase>{phase}</StagePhase>{" "}
                    <StageTitle id={`${buttonId(index)}-title`}>
                      {title}
                    </StageTitle>{" "}
                    <StageMotto>{motto}</StageMotto>
                    {/* Both words are in the page and CSS shows one, so the
                      build's copy can show the first stage open in a row. */}
                    <StageState aria-hidden="true">
                      <span data-state="open">Viewing details</span>
                      <span data-state="closed">See details</span>
                      <StageChevron
                        focusable="false"
                        data-testid="stage-chevron"
                      />
                    </StageState>
                  </StageButton>
                </StageHeading>
                <Panel
                  role="region"
                  id={panelId(index)}
                  aria-labelledby={`${buttonId(index)}-title`}
                  data-open={isOpen}
                  data-first={isFirst}
                >
                  <Checks>
                    {checks.map((check) => (
                      <li key={check}>{check}</li>
                    ))}
                  </Checks>
                  <Aside>
                    <Note>
                      <NoteLabel>What I catch in practice</NoteLabel>
                      <p>{catches}</p>
                    </Note>
                    <Tools aria-label="Tools and artefacts">
                      {tools.map((tool) => (
                        <li key={tool}>{tool}</li>
                      ))}
                    </Tools>
                  </Aside>
                </Panel>
              </Stage>
            );
          },
        )}
      </Pipeline>
    </Block>
  );
};
