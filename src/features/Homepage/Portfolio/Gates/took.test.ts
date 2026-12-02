import { describe, expect, it } from "vitest";
import { took } from "./took";

describe("took", () => {
  it.each([
    [0.5, "<1s", "under a second"],
    [1, "~1s", "about 1 second"],
    [10, "~10s", "about 10 seconds"],
    [15.4, "~15s", "about 15 seconds"],
    [45, "~45s", "about 45 seconds"],
    [89, "~89s", "about 89 seconds"],
    [90, "~2 min", "about 2 minutes"],
    [120, "~2 min", "about 2 minutes"],
    [60 * 5, "~5 min", "about 5 minutes"],
  ])("writes %s seconds as %s, and says %s", (seconds, shown, spoken) => {
    expect(took(seconds)).toEqual({ shown, spoken });
  });

  it("always marks the time as about: never one run's exact figure", () => {
    for (const seconds of [0.2, 3, 44, 119, 600]) {
      expect(took(seconds).shown).toMatch(/^[~<]/);
      expect(took(seconds).spoken).toMatch(/^(about|under) /);
    }
  });
});
