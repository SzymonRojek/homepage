import { Chip, Section, SectionLabel } from "../Section";
import {
  automationSkills,
  languages,
  programmingSkills,
  testingSkills,
  testTypes,
  tools,
} from "../skillsData";
import { education } from "../experienceData";
import {
  Grid,
  Group,
  LearningGroup,
  GroupTitle,
  SkillList,
  Skill,
  Course,
  NextTag,
  Facts,
  FactRow,
  FactName,
  FactList,
} from "./styled";

const groups = [
  { accent: "qa", title: "Testing", skills: testingSkills },
  { accent: "automation", title: "Automation", skills: automationSkills },
  { accent: "dev", title: "Programming", skills: programmingSkills },
] as const;

// Under the lists, each as a name and a row of tags.
const facts = [
  { id: "skills-test-types", name: "Test scope & types", items: testTypes },
  { id: "skills-tools", name: "Tools", items: tools },
  {
    id: "skills-languages",
    name: "Languages",
    items: languages.map(
      ({ name, level }) => `${name} (${level.toLowerCase()})`,
    ),
  },
];

// What I can do, in three short lists, and what I'm learning, as a fourth on
// a soft card: the course I'm preparing for first, tagged "Next", then the
// ones I've done, newest first. Under them the test types, the tools and
// the languages, as tags.
export const Skills = () => (
  // On the page's colour, between the Experience and References bands.
  <Section aria-labelledby="skills">
    <SectionLabel id="skills">Skills &amp; learning</SectionLabel>
    <Grid>
      {groups.map(({ accent, title, skills }) => (
        <Group key={title}>
          <GroupTitle $accent={accent}>{title}</GroupTitle>
          <SkillList aria-label={`${title} skills`}>
            {skills.map((skill) => (
              <Skill key={skill}>{skill}</Skill>
            ))}
          </SkillList>
        </Group>
      ))}
      <LearningGroup>
        <GroupTitle $accent="learning">Learning</GroupTitle>
        <SkillList aria-label="Courses and certifications">
          {education.map(({ title, detail, year, next }) => (
            <Skill key={title}>
              {title}
              {next && <NextTag>Next</NextTag>}
              <Course>{next ? detail : `${year} · ${detail}`}</Course>
            </Skill>
          ))}
        </SkillList>
      </LearningGroup>
    </Grid>
    <Facts>
      {facts.map(({ id, name, items }) => (
        <FactRow key={id}>
          <FactName id={id}>{name}</FactName>
          <FactList aria-labelledby={id}>
            {items.map((item) => (
              <Chip key={item}>{item}</Chip>
            ))}
          </FactList>
        </FactRow>
      ))}
    </Facts>
  </Section>
);
