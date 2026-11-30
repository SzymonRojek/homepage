import { Highlight } from "./styled";

// A paragraph with its key words marked; the words themselves don't change.
export const Marked = ({
  text,
  highlight,
}: {
  text: string;
  highlight: string;
}) => {
  const [before, ...rest] = text.split(highlight);

  return rest.length ? (
    <>
      {before}
      <Highlight>{highlight}</Highlight>
      {rest.join(highlight)}
    </>
  ) : (
    text
  );
};
