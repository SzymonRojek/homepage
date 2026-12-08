import { withNewTab } from "../../../../common/newTab";
import { repoUrl, type Project } from "../projectsData";
import { Gates } from "../Gates";
import { Screens } from "../Screens";
import { Stats } from "../Stats";
import {
  Card,
  Tag,
  Name,
  Teaser,
  Facts,
  DemoNote,
  Actions,
  ToggleButton,
  SmallLink,
  Chevron,
  ExternalIcon,
  GitHubIcon,
  type CardLayout,
} from "./styled";

interface ProjectCardProps {
  project: Project;
  expanded: boolean;
  onToggle: () => void;
}

// A short card that only points to the project: what kind it is, the name,
// one sentence and a few facts (or numbers, or the CI gates it passes). The
// featured project's card comes first, across the row, over screenshots of
// the app; the other one, on the testing colour, under it. The full case
// study opens below
// the cards: its button keeps one label, and the chevron (with aria-expanded)
// shows whether it is open. The two links leave the site, marked with an
// arrow and the GitHub mark, and their names say they open a new tab.
export const ProjectCard = ({
  project: {
    title,
    repo,
    description,
    demoUrl,
    demoNote,
    teaser,
    cardTitle,
    facts,
    gates,
    stats,
    tag,
    featured,
    screens,
  },
  expanded,
  onToggle,
}: ProjectCardProps) => {
  const $featured = featured === true;
  // Every card has the same three buttons, so screen readers hear which
  // project each is for ("Case study: Talent Outreach"), from the part of
  // the title before its colon; on screen the card says it. Each name starts
  // with the button's visible words (WCAG 2.5.3, Label in Name).
  const forProject = (label: string) => `${label}: ${title.split(":")[0]}`;
  // A card with its own heading says it there; under the project's name the
  // sentence falls back to the description.
  const sentence = cardTitle ? teaser : (teaser ?? description);
  const layout: CardLayout = screens ? "showcase" : gates ? "gates" : "plain";

  return (
    <Card $expanded={expanded} $featured={$featured} $layout={layout}>
      {tag && <Tag $featured={$featured}>{tag}</Tag>}
      <Name $featured={$featured}>{cardTitle ?? title}</Name>
      {sentence && <Teaser $featured={$featured}>{sentence}</Teaser>}
      {gates && <Gates title={title} gates={gates} />}
      {stats && <Stats title={title} stats={stats} featured={$featured} />}
      {!gates && !stats && facts && (
        <Facts aria-label={`${title}: key facts`} $featured={$featured}>
          {facts.map((fact) => (
            <li key={fact}>{fact}</li>
          ))}
        </Facts>
      )}
      {demoUrl && demoNote && (
        <DemoNote $featured={$featured}>{demoNote}</DemoNote>
      )}
      <Actions>
        <ToggleButton
          type="button"
          aria-label={forProject("Case study")}
          aria-expanded={expanded}
          aria-controls={expanded ? `case-study-${repo}` : undefined}
          onClick={onToggle}
          $featured={$featured}
        >
          Case study
          <Chevron aria-hidden="true" $expanded={expanded} />
        </ToggleButton>
        {demoUrl && (
          <SmallLink
            href={demoUrl}
            aria-label={withNewTab(forProject("Demo"))}
            target="_blank"
            rel="noreferrer"
            $featured={$featured}
          >
            <ExternalIcon aria-hidden="true" />
            Demo
          </SmallLink>
        )}
        <SmallLink
          href={repoUrl(repo)}
          aria-label={withNewTab(forProject("Code"))}
          target="_blank"
          rel="noreferrer"
          $featured={$featured}
        >
          <GitHubIcon aria-hidden="true" />
          Code
        </SmallLink>
      </Actions>
      {screens && <Screens screens={screens} />}
    </Card>
  );
};
