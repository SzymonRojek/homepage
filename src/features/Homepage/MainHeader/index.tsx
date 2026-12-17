import { useRef } from "react";
import photo from "./me-main-hero.webp";
import { mainHeroPhoto } from "./photo";
import { profile } from "../profile";
import { Wave } from "../Wave";
import { useDecode } from "../../../common/useDecode";
import {
  Wrapper,
  PhotoBand,
  Shot,
  Scrim,
  Inner,
  Eyebrow,
  NameAndTitle,
  Headline,
  Highlight,
  Summary,
  Location,
  LocationBreak,
} from "./styled";

// The tagline is the big headline, its last words on a tilted block.
const [before, after] = profile.tagline.split(profile.taglineHighlight);

// The hero: since 2026-12-15 a photograph of me at my desk fills the band,
// a Plum Noir veil lies over its left side and the words stand on it – the
// shape the references page took that morning, which the user asked for
// here as the first thing a visitor meets. The cut-out portrait on its
// panel went with the change: the photograph is the picture of me now.
//
// Contact lives in the top bar and the footer, so the hero has no button of
// its own, and no link either (one down to the recommendations stood under
// the location until 2026-11-30). The headline is the h1 and starts with my
// name and title, which only screen readers and search engines get: on
// screen the top bar shows my name, and the small line over the headline
// the title and the field (since 2026-12-01).
export const MainHeader = () => {
  // The small line over the headline decodes into place as the page opens.
  const eyebrow = useRef<HTMLParagraphElement>(null);
  useDecode(eyebrow);

  return (
    <Wrapper id="top" aria-labelledby="hero-heading">
      <PhotoBand>
        {/* The page's largest paint: fetched ahead of everything else, and
            React writes the preload for the <head> from it. Its own
            proportions are on the element, so the band keeps its room while
            the picture is on its way. */}
        <Shot
          src={photo}
          alt={mainHeroPhoto.alt}
          width={1344}
          height={756}
          fetchPriority="high"
          draggable={false}
        />
        <Scrim aria-hidden="true" />
        <Inner>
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
        </Inner>
        {/* Inside the band, over the picture's foot: its strip carries no
            colour of its own, so the photograph runs on under the swell and
            the page's colour rises into it. */}
        <Wave at="photo" />
      </PhotoBand>
    </Wrapper>
  );
};
