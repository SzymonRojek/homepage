export interface AIItem {
  // My part in a few words: the row's title, so the four can be read in
  // four glances.
  lead: string;
  // What the tool does.
  agent: string;
  // What I do: the part that carries the section, in my own words.
  me: string;
}

// How I use AI, as four open rows since 2026-12-01 (a two-column table
// until then, and an accordion for that one day): each titled by its lead,
// then what the tool does and what I do. Shortened on 2026-12-01 from the user's own draft,
// with three fixes he can overrule: the gate the spec check became kept,
// who built the pilot kept, and wrong steps kept beside missing cases.
// The items run from the strongest claim down since 2026-11-21: the one I
// built, then testing what an agent wrote, then using one daily, then
// deciding whether an agent is worth it at all. They ran the other way, in
// decision order (the user's call on 2026-10-20: judge, use, doubt, build),
// and were reversed at the user's go-ahead because a visitor who skims reads
// the first row and samples the rest, and the first row then said only that
// I sometimes skip the agent, with the result (a real undeclared change
// caught) last. The leads were added the same day; each says only what its
// row already claims.
// The split is the point of the section, so the design makes it instead of
// the text stating it. Every row is work the user confirmed himself on
// 2026-10-19: Copilot daily, the spec-change check he built, the agent pilot
// other engineers built and he tested, and deciding when an agent is not
// worth the setup. Clients, systems, internal tool names and colleagues are
// confidential: describe the approach only, never what the documents hold.
export const howIUseAI = {
  title: "How I use AI",
  // The section's big line: the point of the whole section. It covers all
  // four rows, the first one included, where "The questions are mine."
  // only really covered the second (the user's call, 2026-10-20).
  heading: "The judgement is mine",
  // The word in the line on the mint block.
  headingHighlight: "mine",
  // One line under it on the photograph (the user's pick of four,
  // 2026-12-18): it says why the judgement is his, which is the question
  // the big line raises, and takes nothing from the four rows below it.
  // The four years are the hero's own claim, so the number stays there and
  // this line only leans on it.
  lead: "An agent drafts fast. Knowing what to keep is the part that took four years.",
  // The names of the two parts of each item, above their text.
  parts: { agent: "The agent", me: "Me" },
  // No diagram in this section, by the user's decision on 2026-10-19. Two
  // were tried and dropped: a loop between the agent and me (its arrows were
  // labelled with verbs, so it read as "the agent writes to me", and it
  // repeated the table's own headings), and a flow of how the spec-change
  // check works. The two parts say it better on their own. Don't add one
  // back unless the user asks. No numbers or category labels on the items
  // either (the user, 2026-12-01): How I test's numbered stages are not a
  // pattern to repeat.
  items: [
    {
      lead: "I built this one",
      agent:
        "Compares the baseline spec with the latest version and flags changes.",
      me: "Requirements sometimes changed without notice, so I built this agent and pipeline. It caught a real undeclared change, and coverage is now checked against the current spec before tests run.",
    },
    {
      lead: "I test what it writes",
      agent:
        "Drafts test cases from user stories and mapping docs: a pilot our engineers built.",
      me: "I run it on real work, compare every step against my own design, and feed wrong steps and missing edge cases back to the engineers.",
    },
    {
      lead: "I ask the questions",
      agent:
        "Scans SQL stored procedures and mapping docs for discrepancies. Left alone, it finds nothing.",
      me: "Results depend on the questions I ask and the business rules I give it. I verify every finding myself before it becomes a defect.",
    },
    {
      lead: "I decide if it’s worth it",
      agent: "Requires briefing and context setup regardless of task size.",
      me: "I assess the task first. For simple checks, writing the test by hand is faster than briefing an agent.",
    },
  ] satisfies AIItem[],
};
