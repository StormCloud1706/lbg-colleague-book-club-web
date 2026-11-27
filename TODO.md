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
- [ ] On confirmed vote handover, move the current book and its reviews to Past Reads and make the winning book current.
- [ ] Record the finished book's meeting date: the last Thursday of the relevant month.
- [ ] Make the homepage and current review page reflect the winning book after handover.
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
- [ ] Let members leave star ratings in half-star increments and an optional written review, with a name or anonymously, without signing in.
- [ ] Store reviews against their book so they remain available when it moves to Past Reads.
- [ ] Add View reviews and Add review options for each Past Read, including manual entry of old Microsoft reviews.
- [ ] Calculate the club rating from the book's reviews and update it when reviews are added, including for Past Reads.
- [ ] Leave books with no reviews unrated when moving them to Past Reads; replace an existing past-book rating with the review average once a review is added.
- [ ] Decide the rating scale's minimum and how averages should be rounded for display.

## Homepage updates
- [ ] Ensure current and previous read tiles reflect the intended book when statuses change.
- [ ] Show the review-based club rating for the previous read.

## Monthly voting
- [ ] Add a securely authenticated admin role so only the admin can open and close votes; members do not need to sign in.
- [ ] Enforce admin-only actions in the database, not just in the interface.
- [ ] Replace the picker page with a vote page; pick the choices behind the scenes when a vote opens.
- [ ] Let members submit their choice and show current results as a bar chart.
- [ ] Limit members to one vote per browser without sign-in, accepting that clearing browser data or switching browsers can bypass the limit.
- [ ] Randomly select the winner from tied books.
- [ ] On closing a vote, ask the admin whether to make the winner current; if declined, do not change the books.
- [ ] Decide remaining voting rules, including what happens if no votes are cast and whether a member can change their vote.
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

See [BOOK_CLUB_FLOW.md](./BOOK_CLUB_FLOW.md) for the planned review, voting and book handover flow.
