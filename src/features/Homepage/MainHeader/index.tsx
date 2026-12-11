import { useRef } from "react";
import szymonRojekCutout from "./szymonRojekCutout.webp";
import szymonRojekCutout460 from "./szymonRojekCutout460.webp";
import { profile } from "../profile";
import { Portrait } from "./Portrait";
import { useDecode } from "../../../common/useDecode";
import {
  Wrapper,
  Band,
  BandInner,
  Details,
  Eyebrow,
  NameAndTitle,
  Headline,
  Highlight,
  Summary,
  Location,
  LocationBreak,
} from "./styled";

// The tagline is the big headline, its last words on a tilted green block.
const [before, after] = profile.tagline.split(profile.taglineHighlight);

// The hero's band: the tagline as the headline, the bio and where I can
// work, and the photo on its blue panel beside them.
// Contact lives in the top bar and the footer, so the hero has no button of
// its own, and no link either (one down to the recommendations stood under
// the location until 2026-11-30). The headline is the
// h1 and starts with my name and title, which only screen readers and search
// engines get: on screen the top bar shows my name, and the small line over
// the headline the title and the field (since 2026-12-01).
export const MainHeader = () => {
  // The small line over the headline decodes into place as the page opens.
  const eyebrow = useRef<HTMLParagraphElement>(null);
  useDecode(eyebrow);

  return (
    <Wrapper id="top" aria-labelledby="hero-heading">
      <Band>
        <BandInner>
          <Details>
            <Eyebrow ref={eyebrow}>{profile.eyebrow}</Eyebrow>
            <Headline id="hero-heading">
              {/* The space stays outside the hidden part: a trailing space inside
                it is dropped from the heading's accessible name. */}
              <NameAndTitle>{`${profile.name}, ${profile.title}:`}</NameAndTitle>{" "}
              {before}
              <Highlight>{profile.taglineHighlight}</Highlight>
              {after}
            </Headline>
            <Summary>{profile.bio}</Summary>
            <Location>
              {profile.locationParts[0]}
              <LocationBreak> · </LocationBreak>
              {profile.locationParts[1]}
            </Location>
          </Details>
          <Portrait
            src={szymonRojekCutout}
            smallSrc={szymonRojekCutout460}
            name={profile.name}
          />
        </BandInner>
      </Band>
    </Wrapper>
  );
};
