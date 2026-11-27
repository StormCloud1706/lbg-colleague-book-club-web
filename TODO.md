# Book Club To-dos

Each feature gets its own branch as we work through it.

## Reading list tidy-up
- [x] Tidy titles, authors, summaries and content warnings.
- [x] Standardise genres and check for duplicates.

## Book covers
- [x] Choose and connect a book cover API.
- [x] Match covers to books, with a placeholder when none is available.

## Shared database
- [x] Choose a database and decide who can edit the list.
- [x] Configure Firestore and check edits sync between browser tabs.
- [ ] Decide whether to import any existing browser-saved changes.
- [ ] Revisit public editing and database access rules before adding admin-only features.

## Book lifecycle
- [x] Remove the Add book button from Past Reads.
- [ ] When a book is marked read, prompt for the group rating and move it to Past Reads.
- [ ] Make changing a book to current update the homepage and decide how to handle an existing current read.
- [ ] Keep manual status changes compatible with the future vote-closing workflow.

## Picker card layout
- [x] Make the three cards evenly shaped, including long titles.
- [x] Add book covers while keeping the animation and content warnings.

## Book details
- [ ] Look up page counts for reading-list and past-read books where available.
- [ ] Explore suggesting descriptions, genres and corrected titles/authors from book metadata when adding a book.
- [ ] Let the person adding a book check and edit suggested details; handle missing or ambiguous matches.

## Reviews
- [ ] Create a review page for the current book, linked from its homepage tile.
- [ ] Store reviews against their book so they remain available in Past Reads.
- [ ] Decide how individual ratings relate to the group rating and whether to show an average.

## Homepage updates
- [ ] Ensure current and previous read tiles reflect the intended book when statuses change.
- [ ] Update the club rating when review collection is complete.

## Monthly voting
- [ ] Add a securely authenticated admin role to open and close votes.
- [ ] Replace the picker page with a vote page; pick the choices behind the scenes when a vote opens.
- [ ] Let members submit their choice and show current results as a bar chart.
- [ ] Decide voting rules and how to limit duplicate votes; browser-only checks can be bypassed.
- [ ] On closing a vote, handle ties and prompt for the old current book's group rating before moving it to Past Reads and making the winner current.
- [ ] Decide whether downloadable picker cards are still useful for Teams posts.
- [ ] If useful, add image downloads for sharing picker results in Teams and check the exported layout.

## Picker genre variety
- [ ] Agree what counts as genres being too similar.
- [ ] Apply simple genre-variety rules when picking vote options, with a fallback if variety isn't possible.

## Navigation and layout
- [x] Replace the sidebar with a responsive top header and centre the page content.

## Website feedback
- [ ] Add a feedback form and choose a safe way to deliver responses by email.
- [ ] Consider spam prevention and what personal information, if any, the form should collect.

## Hosting and project structure
- [x] Prepare Firebase Hosting configuration and a production build.
- [ ] Publish and verify an initial hosted version.
- [ ] Keep development deployments separate from the live version.
- [ ] Decide whether development and production need separate Firebase databases.
- [ ] Reorganize code by feature as the app grows, without a premature wholesale rewrite.
