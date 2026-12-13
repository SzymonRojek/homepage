import {
  recommendations,
  recommendationsFeatured,
  recommendationsHeading,
} from "../recommendationsData";
import { Section, SectionLabel } from "../Section";
import { Card } from "./Card";
import { List } from "./styled";

const isFeatured = ({ id }: { id: string }) =>
  recommendationsFeatured.includes(id);
// The three that lead (the user's choice, 2026-11-30), so they fill the
// first row, then the other six; each part newest first.
const inOrder = [
  ...recommendations.filter(isFeatured),
  ...recommendations.filter((item) => !isFeatured(item)),
];

// What people I worked with wrote, word for word: all nine, each with who
// wrote it, one or two of their sentences and a button for the whole text.
//
// Its own page since 2026-12-13 (/references/, features/References), where
// the page's h1 carries the big line that used to open the section and the
// page's lead says who wrote them. On the homepage until then it was the
// last section, on a band of its own, opening on that big line with three
// cards under it and the other six behind a "Show all references" button;
// a page about the references has no reason to hold six of them back, so
// the button, the band and the six hidden cards all went with the move.
export const Recommendations = () => (
  <Section aria-labelledby="references">
    <SectionLabel id="references">{recommendationsHeading}</SectionLabel>
    <List aria-label="Recommendations from colleagues">
      {inOrder.map((item) => (
        <Card key={item.id} recommendation={item} />
      ))}
    </List>
  </Section>
);
