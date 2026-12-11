import { describe, expect, it } from "vitest";
import { changedAssertions, summary } from "./changed-assertions";

const diff = `diff --git a/e2e/hero.spec.ts b/e2e/hero.spec.ts
index 1111111..2222222 100644
--- a/e2e/hero.spec.ts
+++ b/e2e/hero.spec.ts
@@ -10,2 +10,2 @@ test("hero", async () => {
-    await expect(hero.photo).toHaveCount(1);
-    // a comment about the photo
+    await expect(hero.photo).toBeVisible();
@@ -20 +20 @@
-      .toHaveText(["one", "two"]);
diff --git a/src/a.test.ts b/src/a.test.ts
--- a/src/a.test.ts
+++ b/src/a.test.ts
@@ -1 +1,2 @@
+  expect(a).toBe(1);
+  const b = 2;
diff --git a/e2e/old.spec.ts b/e2e/old.spec.ts
deleted file mode 100644
--- a/e2e/old.spec.ts
+++ /dev/null
@@ -1 +0,0 @@
-  expect.soft(old).toBe(true);
`;

describe("changedAssertions", () => {
  it("lists each file's removed assertion lines and counts the added ones", () => {
    expect(changedAssertions(diff)).toEqual([
      {
        file: "e2e/hero.spec.ts",
        removed: [
          "await expect(hero.photo).toHaveCount(1);",
          '.toHaveText(["one", "two"]);',
        ],
        added: 1,
      },
      {
        file: "/dev/null",
        removed: ["expect.soft(old).toBe(true);"],
        added: 0,
      },
    ]);
  });

  it("leaves out files that only gained assertions, and plain lines", () => {
    const files = changedAssertions(diff).map(({ file }) => file);
    expect(files).not.toContain("src/a.test.ts");
    expect(changedAssertions(diff)[0].removed).not.toContain(
      "// a comment about the photo",
    );
  });

  it("reads a --- line as a file's header, not as a removed line", () => {
    // Two files back to back with no "diff --git" line between them, the
    // second named so that its header would pass for an assertion.
    expect(
      changedAssertions(
        "--- a/x.spec.ts\n+++ b/x.spec.ts\n-expect(x).toBe(1);\n" +
          "--- a/e2e/expect.spec.ts\n+++ b/e2e/expect.spec.ts\n-expect(y).toBe(2);\n",
      ),
    ).toEqual([
      { file: "x.spec.ts", removed: ["expect(x).toBe(1);"], added: 0 },
      { file: "e2e/expect.spec.ts", removed: ["expect(y).toBe(2);"], added: 0 },
    ]);
  });
});

describe("summary", () => {
  it("says so when nothing was removed", () => {
    expect(summary([])).toBe(
      "## Assertions\n\nNo assertion was removed or rewritten.\n",
    );
  });

  it("totals the removed lines and shows each file's in a code block", () => {
    const text = summary(changedAssertions(diff));
    expect(text).toContain("3 assertion line(s) removed or rewritten");
    expect(text).toContain("### `e2e/hero.spec.ts`: 2 removed, 1 added");
    expect(text).toContain("### a deleted file: 1 removed, 0 added");
    expect(text).toContain(
      "```ts\nawait expect(hero.photo).toHaveCount(1);\n" +
        '.toHaveText(["one", "two"]);\n```',
    );
  });
});
