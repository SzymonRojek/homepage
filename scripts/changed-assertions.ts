// Lists the assertions a change removed or rewrote, for CI's job summary.
// A test changed to make it pass is the quiet way a suite stops catching
// bugs, and a reviewer of an AI agent's work should see each such line
// without reading the whole diff. It never fails the build: a removed
// assertion is often right (a feature went, a test moved), so it is shown,
// not judged.
//   git diff -U0 <base> HEAD -- <test files> | node scripts/changed-assertions.ts
// A rewritten line shows as removed and added, so it is listed too.

// A line that asserts: expect(...), expect.soft/poll(...), or a matcher.
const assertion = /\bexpect\b|\.(not\.)?to[A-Z]\w*\(/;

export interface FileChange {
  file: string;
  removed: string[];
  added: number;
}

export const changedAssertions = (diff: string): FileChange[] => {
  const files: FileChange[] = [];
  let current: FileChange | undefined;

  for (const line of diff.split("\n")) {
    if (line.startsWith("diff --git ")) {
      current = undefined;
    } else if (line.startsWith("+++ ")) {
      const path = line.slice(4).replace(/^b\//, "");
      current = { file: path, removed: [], added: 0 };
      files.push(current);
    } else if (line.startsWith("--- ")) {
      // The old name; the new one follows on the +++ line.
    } else if (current && line.startsWith("-") && assertion.test(line)) {
      current.removed.push(line.slice(1).trim());
    } else if (current && line.startsWith("+") && assertion.test(line)) {
      current.added += 1;
    }
  }

  return files.filter(({ removed }) => removed.length > 0);
};

// A deleted file's +++ line is /dev/null: name it by what it was.
const shown = (file: string) =>
  file === "/dev/null" ? "a deleted file" : `\`${file}\``;

export const summary = (changes: FileChange[]): string => {
  if (changes.length === 0) {
    return "## Assertions\n\nNo assertion was removed or rewritten.\n";
  }
  const total = changes.reduce((sum, { removed }) => sum + removed.length, 0);
  const sections = changes.map(
    ({ file, removed, added }) =>
      `### ${shown(file)}: ${removed.length} removed, ${added} added\n\n` +
      "```ts\n" +
      removed.join("\n") +
      "\n```\n",
  );
  return (
    `## Assertions\n\n${total} assertion line(s) removed or rewritten. ` +
    "Check that each one still tests what it did, or that it should go.\n\n" +
    sections.join("\n")
  );
};

const main = async () => {
  let diff = "";
  for await (const chunk of process.stdin) diff += chunk;
  process.stdout.write(summary(changedAssertions(diff)));
};

if (process.argv[1]?.endsWith("changed-assertions.ts")) {
  await main();
}
