import { useRef } from "react";
import { BandSection, BigLineMark, SectionLabel } from "../Section";
import { useDecode } from "../../../common/useDecode";
import { experienceHeadline, experienceLabel, jobs } from "../experienceData";
import {
  Label,
  Headline,
  Job,
  Meta,
  Company,
  Location,
  Details,
  Role,
  Points,
} from "./styled";

const [headlineStart, headlineEnd] = experienceHeadline.text.split(
  experienceHeadline.highlight,
);

// The job, right after "How I test": only what that section doesn't
// already say.
export const Experience = () => {
  const label = useRef<HTMLParagraphElement>(null);
  useDecode(label);

  return (
    // On a lavender band (one step up in the dark theme), after Projects on
    // the page's colour.
    <BandSection $band="card" aria-labelledby="experience">
      <SectionLabel id="experience">Experience</SectionLabel>
      {/* Over the big line, the name and the period, which decode into
        place as the section comes into view. */}
      <Label ref={label}>{experienceLabel}</Label>
      <Headline>
        {headlineStart}
        <BigLineMark>{experienceHeadline.highlight}</BigLineMark>
        {headlineEnd}
      </Headline>
      {jobs.map(({ role, company, location, details, points }) => (
        <Job key={`${role}-${company}`} aria-label={`${role}, ${company}`}>
          <Meta>
            <Company>{company}</Company>
            <Location>{location}</Location>
            <Details>{details}</Details>
          </Meta>
          <div>
            <Role>{role}</Role>
            <Points>
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </Points>
          </div>
        </Job>
      ))}
    </BandSection>
  );
};
