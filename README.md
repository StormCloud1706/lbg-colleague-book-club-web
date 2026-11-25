# Colleague Book Club

A book club app built for a community I run, and a learning project that is growing beyond its original brief.

## The story behind the project

I developed the original app as my final project for a learning and development scheme at work. I also run the book club at my workplace hub, so I wanted to build something useful for the people taking part: one place to collect suggestions, see what we're reading and look back at the books we've discussed.

The original book club app sat within a larger group project. This repository is a standalone rebuild, recreated from screenshots and the exported reading list.

Now that the scheme has finished, I intend to keep developing the app and publish it for our book club to use. This repository documents that progression, from recreating the original experience to adding shared data, reviews and monthly voting.

## What it does today

- **Club homepage** with the current read, next meeting and previous read.
- **Reading list** with search, genre filters, sorting, pagination and descriptions alongside book details.
- **Book management** for adding, editing and removing books.
- **Past reads** with club ratings, descriptions and content warnings.
- **Book covers** loaded directly using saved Open Library cover IDs, with a placeholder when no matching cover is available.
- **Random book picker** with three distinct suggestions, individual re-rolls and an animated reveal. Equal-sized tiles include covers and scrollable details for longer descriptions and content warnings.
- **Browser storage** so changes survive a refresh on the same browser and device.
- **Responsive layouts** and reduced-motion support for the picker animation.

## Built with

React, Vite, React Router, CSS, Lucide icons, the Open Library Search API and the browser's localStorage API.

## Where it's heading

The next stage is to turn the standalone app into a shared space for the club:

- Shared database storage.
- Picker cards that can be downloaded for Teams posts.
- Member reviews and automatically updated homepage tiles.
- Monthly voting and more varied genre choices in the picker.

See [TODO.md](./TODO.md) for the working checklist. Feature branches and incremental commits record the development as it progresses.

## Running locally

You'll need a Node.js version supported by Vite and npm.

```sh
npm install
npm run dev
```

Open the local address printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Check the code with Oxlint |
| `node --test src/bookCovers.test.js` | Check cover matching and lookup reuse |
| `npm run build` | Create a production build in `dist` |
| `npm run preview` | Preview the production build locally |

## Current limitations

This is a work in progress, not yet a shared, hosted service. Book changes are saved only in the browser where they were made; they aren't synchronised between members and may be lost if browser data is cleared. There is no backend, member authentication or database yet.

The bundled reading list contains 99 books: 85 suggestions, 13 past reads and one current read. It was imported from a text export, and checking and tidying that data is part of the planned work.

The bundled books already contain Open Library cover IDs (or `null` for no matching cover), so viewing them does not call the search API. Older browser-saved lists receive these IDs, including corrections to previously missing covers, without replacing edits, restoring deleted books or changing book statuses.

New books, or books whose title or author has changed, are searched when their cover is first displayed in the Reading List, Past Reads or final picker results. These searches send the title and author to Open Library and respect its one-search-per-second limit. The resulting ID, including a confirmed missing match, is saved with the book in browser storage and reused after refresh. Animation previews do not trigger searches. Search failures are not saved as missing matches, so they can be retried on a later visit.

Matching checks author aliases and coauthors, and prefers covers from matching English editions even when the work's main catalogue title is in another language. If search provides no cover, a verified edition's ISBN or Open Library edition ID is used to check its cover metadata. Sequels and boxed sets are not substituted for individual books. Older missing results for custom or renamed books are retried once with this improved matching and then saved again.

Missing matches show "No matching cover"; failed searches or image downloads show "Could not load cover". Images still require a connection to Open Library. If browser storage cannot save a lookup, the app displays a storage error and the result will not survive refresh.

Meeting details are currently maintained in the app rather than through an editing screen. Hosting is planned; a static deployment will need to serve `index.html` for client-side routes as well as the homepage.
