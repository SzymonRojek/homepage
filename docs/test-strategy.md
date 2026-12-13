# Test strategy

How https://szymonrojek.com/ is tested, and why this way, now lives on the site itself, as five pages in the order the work happens (since 2026-12-11):

1. [Risk analysis](https://szymonrojek.com/this-site/risks/): the approach, the scope, fifteen product risks ranked by likelihood and impact, and the tests that cover each one
2. [Test levels](https://szymonrojek.com/this-site/levels/): test levels, techniques, and the quality characteristics of ISO/IEC 25010:2023
3. [Automation framework](https://szymonrojek.com/this-site/framework/): page objects, locators, fixtures, what lint forbids, browsers and devices, flaky tests
4. [Quality gates](https://szymonrojek.com/this-site/pipeline/): entry and exit criteria, the gates every push passes, the scheduled workflows, pipeline security, and the way back
5. [Test effectiveness](https://szymonrojek.com/this-site/results/): seeded bugs, mutation testing, the dated results, defects, and how the AI agents that help are kept in check

Together they follow the shape of an ISO/IEC/IEEE 29119-3 test strategy, kept to what a small static site needs. They are reached through the top bar's "Test strategy" item, which opens the five; a hub page stood at https://szymonrojek.com/this-site/ from 11 to 13 December 2026, and that address now sends a visitor to the first page.

The text has one home: [`src/features/ThisSite/pagesData.ts`](../src/features/ThisSite/pagesData.ts). Change it there; a dated result (an audit's counts, a flaky run, a mutation score) goes into the "Dated results" table on the last page.
