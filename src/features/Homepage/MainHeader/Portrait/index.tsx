import { useTheme } from "styled-components";
import { Frame, Stage, Circle, Panel, Rows, Row, Photo } from "./styled";

interface PortraitProps {
  src: string;
  // The same photo at half the size (460px): enough for most phones.
  smallSrc: string;
  name: string;
}

// One photo, its background cut out, in its own colours, standing on a
// rounded panel of muted plum, the top of the head rising above the panel's
// top edge (since 2026-11-30, after the Pinterest Palette 2026 page), with
// two filled circles in the accent behind the panel. It replaced
// the duotone photo that melted into the dark hero on 2026-11-29, with the
// redesign: the hero is a light band now, and a photo fading into it would
// only look washed out. It stays still.
export const Portrait = ({ src, smallSrc, name }: PortraitProps) => {
  const { breakpoints } = useTheme();

  return (
    <Frame>
      <Stage>
        <Circle $at="top" aria-hidden="true" />
        <Circle $at="side" aria-hidden="true" />
        <Panel>
          {/* Three rows of a table drawn across the panel, behind the
              photo, the middle one passed. Decoration alone. */}
          <Rows aria-hidden="true">
            <Row>row 1042</Row>
            <Row $passed>row 1043 ✓</Row>
            <Row>row 1044</Row>
          </Rows>
          {/* The page's largest paint: fetched ahead of everything else, and
              React gives the preload it writes for the <head> the same
              priority and choice of sizes. The square photo fills its panel,
              so it needs the panel's height: on phones about 46% of the
              screen's width (Frame in styled.ts), elsewhere at most 344px.
              Most phones take the 460px copy (a third of the bytes); 3x
              screens and desktops at 2x the 920px. */}
          <Photo
            src={src}
            srcSet={`${smallSrc} 460w, ${src} 920w`}
            sizes={`(max-width: ${breakpoints.mobileMax}px) 46vw, 344px`}
            alt={name}
            draggable={false}
            fetchPriority="high"
          />
        </Panel>
      </Stage>
    </Frame>
  );
};
