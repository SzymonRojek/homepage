import type { Recommendation } from "../recommendationsData";
import {
  Caption,
  RoleLine,
  Dated,
  LinkedInSource,
  EmailSource,
} from "./styled";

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
  // The lead's: under the words, the name after a dash, the date on the
  // role's line. A card's: over the words, the date on a line of its own.
  signature?: boolean;
  // The name's id, for a button that points to whose words it opens.
  nameId?: string;
}

// Who wrote it, then their job, the month and where the words came from: a
// small mark, decorative and not a link (the originals aren't linked). The
// at-sign marks the ones that arrived by email rather than through
// LinkedIn, each cut by a mask of its own id, so two never share one.
export const Byline = ({
  recommendation: { id, name, role, company, date, source },
  signature = false,
  nameId,
}: BylineProps) => (
  <Caption $signature={signature}>
    <strong id={nameId}>{name}</strong>
    <RoleLine>
      <span>
        {role} at {company}
      </span>
      <Dated $inline={signature}>
        {/* Real text, not CSS: copied, or read out, the role and the month
            stay apart ("Equiniti · Jan ’25", not "EquinitiJan ’25"). A
            card's month has a line of its own and needs none. */}
        {signature && " · "}
        <time dateTime={toDateTime(date)}>{toShortDate(date)}</time>
        {source === "email" ? (
          <EmailSource
            maskId={`recommendation-email-${id}${signature ? "-lead" : ""}`}
            aria-hidden="true"
            focusable="false"
            data-source="email"
          />
        ) : (
          <LinkedInSource
            aria-hidden="true"
            focusable="false"
            data-source="linkedin"
          />
        )}
      </Dated>
    </RoleLine>
  </Caption>
);
