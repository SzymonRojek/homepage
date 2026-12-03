// Where I live: in the page's structured data only, not on screen.
const basedIn = "Hove, UK";
const title = "Test Engineer";
// What the title alone never says: the work itself. It goes into the page's
// <title> and into the structured data, the two places a search engine and an
// AI tool weigh hardest, and deliberately not into the hero, where the bio
// already names the work. Keep it in step with the bio.
// "Data QA, ETL & Data Migration Testing" since 2026-11-27, when the search
// turned to data testing roles: these are the words recruiters type, and the
// title is where a search engine weighs them hardest. Data QA is the
// umbrella; ETL and migration are named for the search, not for the reader.
const specialism = "Data QA, ETL & Data Migration Testing";

export const profile = {
  name: "Szymon Rojek",
  // It leads the h1 for screen readers and search engines, and goes into
  // the page's <title> and the structured data.
  title,
  // The small line over the headline, in capitals on screen (CSS, so screen
  // readers read words, not letters): the job and the field. Back on
  // 2026-12-01 at the user's word, as "Test Engineer · Data QA"; a title
  // line over the headline stood there until 2026-11-29 and was removed.
  eyebrow: `${title} \u00b7 Data QA`,
  specialism,
  // My own words: passing checks are where I start, not where I stop.
  tagline: "I don’t stop at green",
  // The words in the tagline on the tilted mint block.
  taglineHighlight: "green",
  // The roles I want ("Open to" over "Data QA and Test Automation roles")
  // stood under the bio until 2026-11-30, when the user had the block taken
  // off the hero: don't put it back unless he asks. The page's search
  // description (index.html) still names the roles.
  // A link under the location, "9 references from people I’ve worked
  // with", stood here from 2026-11-21 until 2026-11-30, when the user had it
  // taken off the hero: the top bar's "References" link leads there. Don't
  // put it back unless he asks.
  // Under the roles: where I am, and that I would move for the right one.
  // This was taken off the hero once, as "Full right to work in the UK ·
  // Open to relocation", and came back on 2026-11-10 at the user's word,
  // trimmed to these two facts: the right-to-work claim stays in the README
  // and is not on the page. The place comes from basedIn, so the hero and
  // the structured data cannot drift apart. A third fact, the day I can
  // start ("Available from 2 January 2027"), closed the line from 2026-11-21
  // until 2026-11-30, when the user had it taken off: don't put a date back
  // unless he asks.
  locationLine: `Based in ${basedIn} \u00b7 Open to relocation`,
  // The same two facts, which the hero puts on two lines on phones and
  // tablets (the user, 2026-12-01) and on one, with the dot, above.
  locationParts: [`Based in ${basedIn}`, "Open to relocation"],
  basedIn,
  // "Four years", spelled out since 2026-11-30, at the user's word; it was
  // the digit "4" from 2026-11-21, for a scanning eye that stops on
  // numerals. True from the job's start in November 2022 to its end in
  // November 2026.
  // Reworded on 2026-11-27 for data testing roles, in the user's words: ETL
  // is named beside migration (a migration is a one-off move, ETL a load
  // that runs again and again), and the second sentence says only that I
  // can automate tests. Playwright and the apps I built are named in Skills
  // and Projects, not here: he asked for the tool to stay out of the hero.
  // "ETL", not "ETL processes": with the extra word the bio filled three
  // lines to the last 5px on a 360px phone, and CI's fallback font spilled
  // it onto a fourth, so the page moved when the real font arrived
  // (e2e/fonts.spec.ts, layout shift 0.024). The user chose to drop the word.
  // It ended "automate tests too." until the same day: CI's fallback font
  // runs about 4% wider than the Mac's, and "too." still landed alone on a
  // fourth line (CI's trace shows it). Without it the bio keeps three lines
  // at 360, 390 and 412px with the fallback up to 7% wider.
  // One sentence since 2026-12-01, in the user's words ("validating … and
  // ETL pipelines"): the second, "I taught myself to code, so I can
  // automate tests.", went the same day; Skills and Projects show the
  // automation.
  bio: "Four years validating financial data migrations and ETL pipelines with SQL at Equiniti.",
  // The footer's heading: what a team wants, in terms a tester can stand
  // behind. "Let’s ship something that doesn’t break" until 2026-12-02,
  // when the user dropped it: testing shows that defects are there, never
  // that there are none, so no tester can promise it.
  contactHeading: "Let’s ship something that users can trust",
  // Its last words, in the accent (Wasabi on the dark footer), reached in
  // two steps each time the footer comes into view: what a tester checks,
  // then what users get (the user's pick, 2026-12-02). "works", what a
  // developer says, came first until 2026-12-03, when he dropped it so the
  // typing could go slower and pause longer within 5 s. Each step shorter
  // than the last words, which hold the place, so the heading never
  // changes size.
  contactHighlight: "users can trust",
  contactSteps: ["is tested"],
  // What matters to me in a team, in my own words, and the one invite to get
  // in touch, as one paragraph in the footer.
  teamNote:
    "Communication matters most to me in a team, with mutual respect and time to get to know one another. If that sounds like your team, I’d like to hear from you.",
  // The live profile (two dashes), confirmed on 15 October 2026; an old CV
  // had /in/szymonrojek/.
  linkedinUrl: "https://www.linkedin.com/in/szymon--rojek/",
};
