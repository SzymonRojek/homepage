---
paths:
  - "src/features/Homepage/**"
  - "src/features/ThisSite/**"
  - "src/features/References/**"
  - "src/features/Page/**"
  - "src/core/App/**"
  - "src/common/**"
  - "index.html"
  - "README.md"
---

# No AI-boilerplate aesthetic

The page has to read as one person's work, not as a template: the recruiters it is for have seen thousands of AI-made portfolios, and they recognise the look in a second. Its look and its words come from decisions the user made one at a time (`page-design.md` keeps them), and many of those decisions were removals of exactly this look. Before adding a visual element or a line of copy, ask: **would this turn up unchanged on a thousand AI-generated portfolios?** If yes, don't add it; if a brief asks for it, say so before building it (see the last section).

## Look

- **Nothing that only fills space:** no badges or pills over headings (a "Shift-left approach" badge on a callout, built and dropped on 2026-11-30), no topic tags on cards (small tags over the References cards were dropped as "the clearest mark of a template", and four cards with topic labels "read as made by AI"), no status dots (an "available" dot in the hero "read as a template").
- **No stock layouts:** no callout card with a coloured stripe down one side, no row of equal feature cards with an icon on top, no card tinted per item (four tinted cards in Skills: dropped for "uneven heights, template look"), no pastel band per section (dropped: "they read as a template").
- **Flat:** no gradients (one exception, the shaded face of How I test's four raised stages, at the user's word), glows, gradient text, frosted glass or drop shadows (`theme.boxShadow` is "none"; the few shadows on the page, the header's, the back-to-top button's, the soft relief of How I test's four stages and the same relief on the reference cards, which the user asked for after their band went on 2026-12-13, are listed in `page-design.md`; don't add more).
- **No emoji or stock icons** as bullets or beside headings, and no illustration of the obvious: a bug icon is the QA portfolio cliché, and even the faint bug watermark in How I test went on 2026-12-01. One exception, at the user's word on 2026-12-02 against the agent's advice: a small drawing on each of How I test's four stages, drawn from a table's own parts; it is not a pattern to repeat.
- **No repeated mark on every item:** the same icon, tick or bullet glyph in front of every line reads as decoration, not content. How I test's twelve ticks on accent discs went on 2026-12-01 for plain lines parted by hairlines.
- **Words stay words:** no chips or pills for things that are only text, unless the user asks. Chips live in the rows under Skills, and since 2026-12-01 as monospace tool labels in How I test's panel, both at the user's word; don't spread them further.
- **No structure for its own sake:** no step labels, "Step 1 of 3" or diagrams added unasked. How I test's numbered pipeline with phases is the user's own brief (2026-12-01), taken against the agent's advice; it is not a pattern to repeat elsewhere.
- **One accent colour** (see `page-design.md`), never a second one to make something "pop".
- **No animation for its own sake:** four decorative ones for the top bar were tried and rejected. On 2026-12-02 the user chose, from working mock-ups and knowing the agent advised against most of them, a set that stays: the dot along How I test's track, the labels that decode (the hero's line and Experience's; the strategy pages' small line took it too on 2026-12-15, at his word), the footer heading's ending typed with a cursor, the theme opening as a circle, the "Copied" bar rising over the copy button, which also gives a little as it is pressed, the reference cards growing, and the CI gates spinning as they run; with the faint grid behind the hero and the rows behind the photo. They are his picks, each played once (the footer's typing each time the footer is reached, at his word) or on a press, never looping; they are not a licence for more.

## Words

- **Plain, specific, in the user's voice:** what was done, with what, and what it found. No claim the user hasn't confirmed (a skill, a method, a result): ask instead, as with "boundary" and "exploratory" on 2026-12-01.
- **None of the stock vocabulary:** "passionate", "leverage", "seamless", "robust", "cutting-edge", "results-driven", "detail-oriented", "dive into", "unlock", "elevate", "empower", "journey", "in today's fast-paced world", "I'm excited to".
- **Headings:** no label, colon and subtitle ("Beyond the obvious bugs: catching defects before data even exists" was built and dropped), no Title Case, no full stop on a big heading.
- **No empty sentences** (the user, 2026-12-13, of the strategy pages: "no so-called empty sentences, writing for the sake of writing"). Every sentence has to carry a fact the reader does not have yet. The kinds that went: a lead that restates the heading or the table's own columns ("Each risk to the tests that cover it"), a clause explaining why a rule is a rule where the rule is stated once already ("so none depends on anyone remembering it"), a closing paragraph that sums the part up, examples that repeat the rows of the table beneath them, and any fact stated on a second page – a number, a floor or a schedule belongs to one place (`pagesData.test.ts` holds that for the measured ones). The site's written pages are read as one document: before adding a sentence, find where the fact already lives. This binds the strategy pages most, since they are the one body of text on the site that an agent wrote rather than the user.
- **No padding:** no lists of three for rhythm's sake, no "Why it matters" block (removed from How I test on purpose), no closing line that sums up the section, no tag or label that repeats a sentence beside it. Each fact lives in one place.
- **No "not just X, but Y"** or "it's not about X, it's about Y" in copy you write. The How I test story says "I don't just test the migrated data – I test the logic that moves it" in the user's own words: the user's words stay as written.
- **British spelling and punctuation:** a spaced en dash ( – ), never an unspaced em dash (—).

## Briefs from other tools

The user sometimes pastes briefs written by another AI. They tend to ask for exactly these patterns: callout cards, badges, chips, labels like "Shift-left approach", Title Case tags, a stripe of accent colour. Build what the user wants, but first name the pattern and the earlier decision it reverses, in one line each, so the choice is made knowingly. The user's own words and explicit choices win over this file.
