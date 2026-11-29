import { Fragment } from "react";
import szymonRojekCutout from "./szymonRojekCutout.webp";
import szymonRojekCutout460 from "./szymonRojekCutout460.webp";
import { profile } from "../profile";
import { recommendations } from "../recommendationsData";
import { Portrait } from "./Portrait";
import {
  Wrapper,
  Band,
  BandInner,
  Details,
  NameAndTitle,
  Headline,
  Highlight,
  Summary,
  NextRole,
  Location,
  ReferencesLink,
} from "./styled";

// The tagline is the big headline, its last words on a tilted green block.
const [before, after] = profile.tagline.split(profile.taglineHighlight);

// The deep-green brand band: the tagline as the headline, the roles I want
// and where I can work, and the photo rising from the band's bottom edge.
// Contact lives in the top bar and the footer, so the hero has no button of
// its own, and one link: down to the recommendations. The headline is the
// h1 and starts with my name and title, which only screen readers and search
// engines get: on screen the top bar shows my name, and the title is not
// shown here at all (it stood over the headline until 2026-11-29; the bio
// and the roles under it say what I do).
export const MainHeader = () => (
  <Wrapper id="top">
    <Band>
      <BandInner>
        <Details>
          <Headline>
            {/* The space stays outside the hidden part: a trailing space inside
                it is dropped from the heading's accessible name. */}
            <NameAndTitle>{`${profile.name}, ${profile.title}:`}</NameAndTitle>{" "}
            {before}
            <Highlight>{profile.taglineHighlight}</Highlight>
            {after}
          </Headline>
          <Summary>{profile.bio}</Summary>
          <NextRole>
            <dt>{profile.lookingFor.label}</dt>
            <dd>
              {profile.lookingFor.lines.map((phrases, index) => (
                <Fragment key={phrases.join(" ")}>
                  {index > 0 && " "}
                  <span>
                    {phrases.map((phrase, at) => (
                      <Fragment key={phrase}>
                        {at > 0 && " "}
                        <span>{phrase}</span>
                      </Fragment>
                    ))}
                  </span>
                </Fragment>
              ))}
            </dd>
          </NextRole>
          <Location>
            {profile.locationLine}
            {/* Inside the same line's paragraph, so the hero's grid on phones
                keeps its rows. The arrow is decoration. */}
            <ReferencesLink href={profile.referencesLink.href}>
              {`${recommendations.length} ${profile.referencesLink.label}`}
              <span aria-hidden="true"> ↓</span>
            </ReferencesLink>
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
