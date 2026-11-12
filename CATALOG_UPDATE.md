# CyberStudy 2.0 — learning catalog update

Prepared 12 November 2026. Release asset version: 2.2.0.

## What changed

The Learn page now organises CyberStudy as a learning library. Its design reference was [LabEx Learn](https://labex.io/learn): horizontal navigation, featured paths, certification discovery, topic filtering and a course-card catalog. The CyberStudy brand, illustrations, lesson text and exercises are original. No LabEx lessons, logos, screenshots, learner counts, testimonials or paid content were copied.

- Four featured learning paths connect existing chapters, new lessons and existing labs in a suggested order.
- Search, topic filters, activity-type filters, reset, empty results and show-more controls work locally.
- The catalog contains 24 activities: 12 existing chapters, six new guided lessons and six existing mini-labs.
- Six new lessons cover Linux, networking, Git, Python log analysis, web security and cloud security. Each has three sections, an activity with expected reasoning, a knowledge check, private browser notes and official reference links.
- Correctly answer a lesson check before marking it complete. Completion remains self-reported practice, not a certification. It can be undone.
- The original dashboard remains under My learning. Roadmaps, certifications, daily quiz, review and progress remain available.
- New visitors start with the light appearance. Existing saved dark, light or system preferences are honoured.

## Preservation

The original question bank, chapters and career-role definitions are unchanged. Their content fingerprints are checked by `check-v2.cjs`.

The same `cyberstudy-v1` storage key remains in use. Existing history, wrong-answer queues, active sessions, chapter completions, lab results and lab notes are retained. New lesson state is additive in `courseProgress`, keyed by stable lesson IDs. Changing domains or browsers does not move saved progress; clearing browser storage removes it.

Before editing, a complete archive of GitHub main at `8ad169a445843689d6b57a3c4293344e53734171` was saved outside the source directory. Existing dirty working folders were left intact; this update was developed in a separate checkout.

## Files to learn from

1. `index.html`: page structure, navigation and script order.
2. `learning-content.js`: original lesson data. Add a lesson here using the same schema.
3. `catalog.js`: catalog rendering, search/filter state, learning paths, checks and notes. It delegates existing pages to the previous renderer.
4. `catalog.css`: responsive layout and catalog components; existing study styles remain in `style.css`.
5. `check-catalog.cjs`: integration checks using a small DOM stub. It is a logic test, not a real browser.

Run `node check-all.cjs` from the source folder. No dependency installation or build step is required.

## Verification and limits

- All six automated suites pass: existing questions/chapters/roles, stored progress, scoring, review, themes, certifications/labs, and the new catalog integration suite.
- The new suite exercises all 24 activity routes, all six lesson readers, four paths, combined filters, pagination, note escaping, completion gating, invalid inputs and storage failures.
- The local HTTP server returned 200 in its own process. Separate requests and the side-panel browser timed out. The browser also blocks direct `file:` navigation. Consequently desktop/mobile visual layout and live keyboard interactions have not been browser-verified in this environment.
- Responsive CSS is implemented for desktop, tablet and mobile. This is implementation, not proof of a completed visual QA pass.
- No new backend, accounts, cloud sync, live Linux terminal, virtual machine, AI tutor, app-store package or payment flow is included. Mini-labs remain fictional decision exercises. External certification and documentation pages can change independently.

## Next steps

1. Open the source's `index.html` in a normal local browser, or serve the folder with an existing static server. Confirm the Learn, course reader and daily quiz at approximately 1440, 768 and 390 pixels wide.
2. Test keyboard focus, filters, theme changes, long notes and reload persistence in that browser.
3. Confirm the GitHub Pages deployment for the published commit before calling the public redesign live. The previous Pages run was still queued when this update began.
4. Build deeper original labs and projects step by step. Hosted terminals need a separate backend, isolation, budgets and abuse controls; do not present the current reading exercises as cloud machines.

## Suggested first developer exercise

Change one new lesson summary in `learning-content.js`. Run `node check-all.cjs`, open the catalog and search for a word from the changed summary. Explain how `getCatalogItems()` connects your data to the visible card before adding another feature.
