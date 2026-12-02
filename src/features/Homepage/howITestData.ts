export interface TestingStage {
  // When in the pipeline the stage happens, a few words over its title.
  phase: string;
  title: string;
  // The principle behind the stage, one line in italics.
  motto: string;
  // What the stage checks: the points of its detail panel.
  checks: string[];
  // What the stage catches in practice, one sentence beside the checks.
  catches: string;
  // The tools and artefacts the stage uses.
  tools: string[];
  // The small drawing at the card's top-right (HowITest/icons), since
  // 2026-12-02: a table read against its spec, a test case, two tables
  // side by side, a lens. Decoration, drawn from a table's own parts.
  icon: "audit" | "design" | "reconcile" | "diagnose";
}

// How I test, from the experience section and my own description.
// Clients, systems and figures are confidential: describe the approach only.
export const howITest = {
  title: "How I test",
  // In my own words: what I enjoy most about testing. It opens the section,
  // before the method. No systems, no figures.
  story: {
    title: "Beyond the obvious bugs",
    // The word in the title set in the brand blue.
    highlight: "obvious",
    // Shortened on 2026-10-17 from two paragraphs, keeping all three points:
    // bugs in the stored procedures, reading them against the requirements
    // and mapping documents, and going through cases with the developers.
    // A case led it from 2026-10-23 ("A report that ran and produced its
    // numbers was still missing accounts: one misspelt word in a WHERE
    // clause.") until 2026-11-30, when the user had that sentence removed:
    // don't put it back unless he asks. Rewritten in his words the same day
    // for a tighter rhythm. On 2026-12-01 cut to one sentence, the claim,
    // at his word: its details (the stored procedures read against the
    // mapping documents, the solution designers questioned, the edge cases
    // walked through with the developers) are stage 00's checks, and the
    // page says each fact once. No client, no system, no figures.
    paragraphs: [
      "I don't just test the migrated data – I test the logic that moves it, starting before the first row is loaded.",
    ],
  },
  // Since 2026-12-01 the method is a pipeline of four stages, numbered from
  // 00, an accordion: in a row on wide screens with the first open, in a
  // column on narrow ones with all closed (the user's brief, in his words; headings and tools in sentence case, as on the rest of the
  // page). Before then: three stages of a title, a motto and a few points,
  // shortened on 2026-10-17 from a paragraph each and tightened on
  // 2026-12-01, when "boundary" and the exploratory point came in at his
  // word.
  stages: [
    {
      phase: "Before data exists",
      title: "Static SQL audit",
      icon: "audit",
      motto: "Catching logic flaws at the source.",
      checks: [
        "Stored procedures reviewed directly against mapping specs",
        // Confirmed by the user on 2026-12-01: NULLs set on text fields,
        // among others, found in the stored procedures themselves.
        "NULL handling & data type mismatches flagged before first test load",
        "Requirements challenged with solution designers early",
        "Tricky transformation branches walked through with SQL developers",
      ],
      // What he found in the procedures, in his words (2026-12-01): joins the
      // spec documents didn't call for, NULLs set on text fields, wrong field
      // names. The brief's "ambiguous business rules" went: not confirmed.
      catches:
        "Joins the spec never called for, NULLs set on text fields and wrong field names – before a single row is migrated.",
      tools: ["Stored procedures", "Mapping docs", "Design reviews"],
    },
    {
      phase: "Test design",
      title: "Rules & Gherkin",
      icon: "design",
      motto: "Ambiguous rules create silent data bugs.",
      checks: [
        "Positive, negative & boundary cases derived from mapping rules",
        // Gherkin came from the CV (2026-11-21): the page named it nowhere,
        // and it is a word recruiters search for.
        "Written in Gherkin (Azure DevOps) and traced to requirements",
        "One test per logical branch (no OR-chained outcomes)",
        "Peer-reviewed before execution",
      ],
      // All three confirmed by the user on 2026-12-01.
      catches:
        "Untested edge branches, conflicting acceptance criteria, and false-positive test scenarios.",
      tools: ["Gherkin", "Azure DevOps", "Peer review"],
    },
    {
      phase: "Execution",
      title: "SQL reconciliation",
      icon: "reconcile",
      motto: "A number can match and still be wrong.",
      checks: [
        // Named as recruiters search for them since 2026-11-27.
        "Source-to-target completeness: counts, totals & field values",
        "Unexpected nulls, duplicates & referential integrity",
        "Transformation logic & business rules validation",
        "Power BI reports reconciled against underlying SQL data",
      ],
      // All four confirmed by the user on 2026-12-01.
      catches:
        "Silent truncation, duplicate records, rounding errors, and Power BI visuals masking bad underlying queries.",
      tools: ["T-SQL", "Stored procedures", "Power BI"],
    },
    {
      phase: "Diagnostics",
      title: "Root-cause analysis",
      icon: "diagnose",
      motto: "Fixing a symptom only delays the failure.",
      checks: [
        "Anomalies chased with exploratory SQL, beyond scripted tests",
        "Traced to data, transformation logic, SQL, or requirement",
        "Logged in Azure DevOps with full repro steps & evidence",
        "Fix retested directly with the developers",
      ],
      // Confirmed by the user on 2026-12-01: causes found further back, in
      // the source data or an earlier step, affecting many records.
      catches:
        "Systemic pipeline defects and upstream data corruption rather than isolated surface symptoms.",
      tools: ["Root-cause analysis", "Exploratory SQL", "Repro steps"],
    },
  ] satisfies TestingStage[],
};
