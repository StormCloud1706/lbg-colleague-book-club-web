# Planned book club flow

This describes planned functionality, not features that are already available. See [TODO.md](./TODO.md) for implementation tasks.

## Reviews

- The homepage links to a review page for the current book.
- Members can leave a star rating, including half stars, and an optional written review. They may enter a name or remain anonymous; members do not need to sign in.
- Reviews belong to a book and remain available after it moves to Past Reads.
- Each Past Read has options to view its reviews and add another review. Old reviews from Microsoft can be entered manually here.
- The club rating is the average of the book's reviews and updates when a review is added. A book with no reviews is unrated when it moves to Past Reads.
- Past books may already have a club rating. Once a review is added for one of these books, the review average replaces its old rating.

## Voting and handover

1. The admin opens a vote. The app selects the choices behind the scenes and members can see the results as a bar chart.
2. Members can vote without signing in. The app limits votes to one per browser, but clearing browser data or using another browser can bypass this.
3. The admin closes the vote. If books are tied, the app randomly selects the winner from the tied books.
4. The admin is asked whether to make the winner the current book. If they decline, the books do not change.
5. If they confirm, the current book moves to Past Reads with its reviews and their average rating, or no rating if there are no reviews. Its finished date is the book club meeting date, the last Thursday of the relevant month.
6. The winning book becomes current. The homepage and current review page reflect the winner, and the previous read tile reflects the finished book.

Only the admin should be able to open or close votes and perform the handover. This requires admin authentication and database rules that enforce those permissions; members should not need accounts to review or vote.

## Still to decide

- The minimum star rating and how to round review averages for display.
- How to identify the relevant meeting month if a vote closes in a different month from the meeting.
- What happens if a vote closes with no votes, whether a member can change their vote, and how to proceed after a handover is declined.
- How manual book status changes interact with the vote handover.
