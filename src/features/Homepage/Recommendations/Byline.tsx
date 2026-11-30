import type { Recommendation } from "../recommendationsData";
import { Caption, NameRow, RoleLine } from "./styled";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// "Oct 2026" as a machine-readable date for <time>: "2026-10".
const toDateTime = (date: string) => {
  const [month, year] = date.split(" ");
  return `${year}-${String(months.indexOf(month) + 1).padStart(2, "0")}`;
};

// "Oct 2026" shortened for the byline: "Oct ’26".
const toShortDate = (date: string) => {
  const [month, year] = date.split(" ");
  return `${month} ’${year.slice(-2)}`;
};

interface BylineProps {
  recommendation: Recommendation;
  // The name's id, for the button that points to whose words it opens.
  nameId: string;
}

// Who wrote it, with the month on the right of the name; then their job.
// Where the words came from is at the card's foot, beside its button.
export const Byline = ({
  recommendation: { name, role, company, date },
  nameId,
}: BylineProps) => (
  <Caption>
    {/* The name and the month are flex items, so a screen reader and a
        copy take them as two, not "Sushant GuptaNov ’26". */}
    <NameRow>
      <strong id={nameId}>{name}</strong>
      <time dateTime={toDateTime(date)}>{toShortDate(date)}</time>
    </NameRow>
    <RoleLine>
      {role} at {company}
    </RoleLine>
  </Caption>
);
