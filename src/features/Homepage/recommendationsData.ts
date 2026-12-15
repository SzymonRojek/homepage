export interface Recommendation {
  // The name as a slug, unique: the ids a card puts in the page (its full
  // text, its byline's name) are built from it, so the build's copy and
  // the browser agree on them.
  id: string;
  // Word for word, one string per paragraph, as on LinkedIn; "…" marks a
  // cut, nothing is reworded. Shown when the card is opened.
  fullText: string[];
  // One or two whole sentences from the full text, word for word, shown
  // while the card is closed (no "…" cut: on a card it read as text the
  // page had clipped, 2026-11-30): the card's two-second skim. Skill
  // and warmth mixed across the nine (the user's choice, 2026-11-30): what
  // they say about me as a person as well as as a tester. The same day
  // David's, John's and Venkat's moved from warmth to the work (AI on real
  // test cases, coverage and defects, SQL and migration), at the user's
  // word after a review, so the featured three all speak to the work.
  pullQuote: string;
  // The key words, marked in the full text: a part of it, word for word.
  // Picked for a recruiter's skim: is he good at it, what does the team
  // gain, how does he work, is he easy to work with.
  highlight: string;
  name: string;
  role: string;
  company: string;
  // Not shown; kept so the source stays checkable against LinkedIn.
  relation: string;
  // Short month and year, shown after the role; the list is newest first.
  date: string;
  // Where the words came from, said in words at the card's foot
  // (recommendationsSources). Most are LinkedIn recommendations; Sushant
  // and David sent theirs by email.
  source: "linkedin" | "email";
}

// My recommendations, the newest first: those from LinkedIn are public to
// all LinkedIn members, and the two marked `source: "email"` were sent to
// me by email instead and appear nowhere else. Drawn in this order: the
// featured three first, then the other six.
export const recommendations: Recommendation[] = [
  {
    id: "sushant-gupta",
    // The only card written from outside the test team, and the only one
    // that says the defects were ones other people had missed: a solution
    // architect's view of the same work.
    highlight: "edge-case scenarios that others overlooked",
    name: "Sushant Gupta",
    role: "Staff Solution Architect",
    company: "Equiniti",
    relation: "sent this to me by email, not through LinkedIn",
    date: "Nov 2026",
    source: "email",
    pullQuote:
      "He regularly identified complex defects and edge-case scenarios that others overlooked, helping to improve solution quality and reduce delivery risk.",
    fullText: [
      "I am pleased to recommend Szymon Rojek, whom I have worked with for approximately three and a half years.",
      "During this time, he consistently proved to be one of the most effective members of the test team. He demonstrated a strong ability to understand solution designs, low-level technical specifications, use cases, and user stories, and translate them into well-structured and thorough test cases.",
      "What stood out most was his analytical approach and attention to detail. He regularly identified complex defects and edge-case scenarios that others overlooked, helping to improve solution quality and reduce delivery risk. His ability to investigate issues, challenge assumptions, and quickly understand complex functionality made him a highly valuable contributor to every project he supported.",
      "In addition to his technical skills, he was reliable, professional, and collaborative, working effectively with architects, developers, and fellow testers.",
      "I would have no hesitation in recommending him for Software Test Engineer or Quality Assurance roles. I am confident he would be a valuable asset to any organisation seeking a skilled and dedicated testing professional.",
    ],
  },
  {
    id: "david-puttock",
    // The one card that marks how far he has come, and the second after
    // John's to corroborate the AI section above.
    highlight: "rapid progression in his technical abilities",
    name: "David Puttock",
    role: "Staff Test Engineer",
    company: "Equiniti",
    relation: "sent this to me by email, not through LinkedIn",
    date: "Nov 2026",
    source: "email",
    pullQuote:
      "More recently he has been focussing on harnessing AI to try to solve real work issues such as aligning previously AI generated test cases to the latest version of the functional requirements documentation.",
    fullText: [
      "Szymon has boundless enthusiasm and persistence for both learning and problem solving. He’s proved his ability to get to the root of complex issues. He has demonstrated abundant willingness to engage and support other members of the functional test team and has also fostered strong links within the development team during his employment.",
      "The rapid progression in his technical abilities over the past three years has been testament to the amount of effort and energy he has invested. More recently he has been focussing on harnessing AI to try to solve real work issues such as aligning previously AI generated test cases to the latest version of the functional requirements documentation.",
      "I hope he finds a challenge in the future suitably worthy of his level of effort and commitment.",
    ],
  },
  {
    id: "meena-yuvaraj",
    // The defect's whole life, which no other card names.
    highlight: "analysing defects and following them through to resolution",
    name: "Meena Yuvaraj",
    role: "Senior Test Engineer",
    company: "Equiniti",
    relation: "was senior to me, but did not manage me directly",
    date: "Nov 2026",
    source: "linkedin",
    pullQuote:
      "He is approachable and always willing to share his knowledge when needed.",
    fullText: [
      "I have had the opportunity to work with Szymon and found him to be a reliable and knowledgeable team member. He has a good understanding of the testing process and approaches his tasks in a structured manner.",
      "He pays attention to detail and ensures that test scenarios are properly covered. He is good at identifying issues, analysing defects and following them through to resolution. He is open to learning new technologies and improving his skills. He has a practical approach to problem-solving and handles his responsibilities well.",
      "He is approachable and always willing to share his knowledge when needed. His commitment and understanding of the work contribute positively to the project. It has been a good experience working with him. I wish him all the best in his future career.",
    ],
  },
  {
    id: "john-burrows",
    highlight: "a great understanding of the latest AI technologies",
    name: "John Burrows",
    role: "Senior Test Engineer",
    company: "Equiniti",
    relation: "was senior to me, but did not manage me directly",
    date: "Oct 2026",
    source: "linkedin",
    pullQuote:
      "This results in excellent test coverage and the exposure of a high percentage of defects, and he is not afraid to question anything he does not understand or thinks may  be incorrect.",
    fullText: [
      "I have had the pleasure of working with Szymon for over three years and in that time, he has proved that he is very passionate in his work, his thirst for knowledge and the constant desire to improve himself. As a tester, he is very thorough  and meticulous in his approach which enables him to create clear an concise test cases. This results in excellent test coverage and the exposure of a high percentage of defects, and he is not afraid to question anything he does not understand or thinks may  be incorrect.",
      "He has a very friendly, helpful and approachable personality and is always willing to provide help, advice and assistance to others on the team and always contributes in team discussions/meetings.",
      "He is always keen to learn and expand and broaden his knowledge and skills and has developed a great understanding of the latest AI technologies and incorporates this to assist in his testing. In his spare time, he has also developed his  own personal website which not only promotes his skills and ability but is an excellent demonstration in his ownership of his own personal development.",
      "I wish him well in his future endeavours and would relish the opportunity to work alongside him in the future.",
    ],
  },
  {
    id: "venkat-nagadasari",
    highlight: "takes ownership across projects",
    name: "Venkat Nagadasari",
    role: "Senior Test Engineer",
    company: "Equiniti",
    relation: "worked with me on the same team",
    date: "Oct 2026",
    source: "linkedin",
    pullQuote:
      "He has solid hands-on skills in SQL and a clear understanding of the data migration flow, and he was always ready to help colleagues whenever they needed guidance.",
    fullText: [
      "I had the pleasure of working with Szymon on Data Migration projects, and he was a real asset to the team. He is strong in both deconversion and conversion work and has valuable experience on AST projects. He has solid hands-on skills in SQL and a clear understanding of the data migration flow, and he was always ready to help colleagues whenever they needed guidance.",
      "Szymon is very proactive. He takes ownership across projects and doesn’t wait to be asked, which made a real difference to the team.",
      "What made working with him even better was his personality. He is kind, friendly and genuinely caring. He always took the time to ask how you were doing, both at work and outside it, and that made him a pleasure to work with every day.",
      "Szymon would be a great addition to any team, and I would happily work with him again. I highly recommend him.",
    ],
  },
  {
    id: "karthikeyan-palanivel",
    highlight: "highly skilled professional",
    name: "Karthikeyan Palanivel",
    role: "Senior Test Engineer",
    company: "Equiniti",
    relation: "worked with me on the same team",
    date: "Oct 2026",
    source: "linkedin",
    pullQuote:
      "His positive attitude and collaborative approach make him a valued member of any team. Keep up the Good work Szymon!!",
    fullText: [
      "I have had the pleasure of working with Szymon Rojek for the past 3 years. He is a highly skilled professional who consistently demonstrates strong technical expertise, attention to detail, and a commitment to quality.",
      "Szymon is always willing to support teammates, share knowledge, and contribute to successful project delivery. His positive attitude and collaborative approach make him a valued member of any team. Keep up the Good work Szymon!!",
    ],
  },
  {
    id: "oskar-wielanowski",
    highlight: "saving the team time and preventing future bugs",
    name: "Oskar Wielanowski",
    role: "SQL Developer",
    company: "EQTek",
    relation: "worked with me on the same team",
    date: "May 2025",
    source: "linkedin",
    pullQuote:
      "From a developer's perspective, what I value most is his commitment to getting to the root cause of issues—not just reporting symptoms.",
    fullText: [
      "I had the pleasure of working with Szymon for several years and can confidently say that he is a test engineer with good technical and interpersonal skills. From a developer's perspective, what I value most is his commitment to getting to the root cause of issues—not just reporting symptoms.",
      "Szymon consistently performs deep analyses that often uncover hidden problems, saving the team time and preventing future bugs. His bug reports are always thorough, well-structured, and contain all the key details needed to move quickly from diagnosis to resolution.",
      "He also fosters a culture of open communication and mutual respect, which makes collaboration smooth and productive. Working with Szymon guarantees quality, reliability, and a positive team atmosphere.",
    ],
  },
  {
    id: "jim-grinsfelder",
    // His closing line, marked in his card since it no longer stands large
    // above the cards (2026-10-17).
    highlight: "you will be fortunate if you get to work with him",
    name: "Jim Grinsfelder",
    role: "Senior Database Engineer",
    company: "Equiniti",
    relation: "worked with me on a different team",
    date: "Jan 2025",
    source: "linkedin",
    pullQuote:
      "His write-ups included everything needed to reproduce the conditions and defects he was reporting.",
    fullText: [
      "Working with Szymon is a pleasure. He is thoughtful and thorough. His write-ups included everything needed to reproduce the conditions and defects he was reporting. He's got a solid understanding of SQL and the context within which we were both working.",
      "I'd gladly work with him in the future and you will be fortunate if you get to work with him.",
    ],
  },
  {
    id: "dawid-kwasnik",
    highlight: "easy to work with",
    name: "Dawid Kwasnik",
    role: "Database Consultant",
    company: "Endava",
    relation: "worked with me on a different team",
    date: "Feb 2024",
    source: "linkedin",
    pullQuote:
      "His positive disposition makes him easy to work with and constitutes his high value in the team.",
    fullText: [
      "Szymon is committed to his tasks and always tries to get to the bottom of the issues. He is persistent in striving to expand his knowledge. His positive disposition makes him easy to work with and constitutes his high value in the team.",
    ],
  },
];

// The section's heading, off screen: its name, as in the top bar.
export const recommendationsHeading = "References";

// The section's title on screen, in the big lines' style (the user,
// 2026-11-30, replacing Jim's sentence shown large above the cards): how
// many wrote and that every word is theirs, which is why the cards carry
// no summaries or labels. The number is counted from the list, so it stays
// true when one is added (a test keeps the list within these words).
const numberWords = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
  "Twenty",
];

export const recommendationsTitle = {
  start: `${numberWords[recommendations.length]} colleagues, `,
  highlight: "in their own words",
};

// One line under the heading on /references/ (the user, 2026-12-13): the
// references are not testers alone. It names the kinds of people who wrote
// them and counts none of them, at his word the same day, after a first
// version that did ("Testers wrote five of the nine…"): no number to go
// stale, and each card gives the name, the role and where the words came
// from. A test checks every kind it names is a role in the list.
//
// One short sentence since 2026-12-15, at his word, when the heading moved
// onto the photograph: it names the four kinds and nothing else, where it
// used to part them into testers and "the people beside them".
export const recommendationsLead =
  "Test engineers, SQL developers, solution architects and database engineers wrote these.";

// The three that lead, in the list's order (the user's choice, 2026-11-30,
// when the other six waited behind a "Show all references" button; since
// 2026-12-13 all nine stand on /references/, and these three fill the first
// row, which is what a visitor reads first).
export const recommendationsFeatured = [
  "sushant-gupta",
  "david-puttock",
  "john-burrows",
];

// Where each recommendation came from, in words at the card's foot, read by
// everyone: visitors, screen readers and search engines. A small icon did
// it until 2026-11-30, faint, hidden from screen readers, and the email
// one's "@" turned up as a stray character in the page's text. So a
// visitor knows which can be checked on LinkedIn.
export const recommendationsSources = {
  linkedin: "Posted on LinkedIn",
  email: "Sent by email",
} as const;

// The words on each card's own button, which opens its full text. The
// section's "Show all references" / "Show fewer references" went on
// 2026-12-13, when the nine took a page of their own and all of them are
// shown from the first paint.
export const recommendationsButtons = {
  // Short, so the source fits beside it; the button points to its card's
  // byline (aria-describedby), so a screen reader hears whose words.
  readMore: "Read more",
  readLess: "Show less",
};
