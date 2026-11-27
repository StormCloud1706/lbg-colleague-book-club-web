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
- **Shared Firestore storage** so visitors see the same book list and edits.
- **Responsive layouts** and reduced-motion support for the picker animation.

## Built with

React, Vite, React Router, CSS, Lucide icons, the Firebase JavaScript SDK, Cloud Firestore and the Open Library Search API.

## How shared books work

The browser runs the React app and connects directly to Cloud Firestore through the Firebase JavaScript SDK; there is no separate application server. Firestore stores each book as a document in the `books` collection. The app listens for changes, so a saved edit appears in other open tabs and devices.

The main pieces are:

- [src/firestoreBooks.js](./src/firestoreBooks.js) creates the Firebase connection, subscribes to books and performs book writes. On first connection it uses a transaction and an initialization marker to add missing bundled books once. It also checks that a cover lookup is still relevant before saving it.
- [src/useBooks.js](./src/useBooks.js) connects Firestore to React state and reports loading and save errors. [src/App.jsx](./src/App.jsx) shares that state with the pages and displays connection errors.
- [src/components/BookForm.jsx](./src/components/BookForm.jsx) waits for a database save before closing; [src/components/BookList.jsx](./src/components/BookList.jsx) passes errors to the form. The existing homepage, reading list, past reads and picker use the shared list.
- [firestore.rules](./firestore.rules) validates book documents and protects the initialization marker. The published rules currently allow anyone to read and change books without signing in.
- [src/firestoreBooks.test.js](./src/firestoreBooks.test.js) exercises initialization, writes and rules against the local Firestore emulator. [firebase.json](./firebase.json) configures the emulator and the prepared Hosting deployment.

Firebase web configuration tells the SDK which project to use; it is not an administrator credential and will be visible in the built website. Existing browser-only data is not deleted or imported. Open Library is a separate service: the browser looks up missing covers there and stores the result in Firestore.

## Where it's heading

The next stage is to turn the standalone app into a shared space for the club:

- Picker cards that can be downloaded for Teams posts.
- Member reviews and automatically updated homepage tiles.
- Monthly voting and more varied genre choices in the picker.

See [TODO.md](./TODO.md) for the working checklist. Feature branches and incremental commits record the development as it progresses.

## Running locally

You'll need a Node.js version supported by Vite and npm.

Set up a Firebase project with a Firestore database and a registered web app. In the Firebase console, open **Project settings**, find your web app under **Your apps**, and select the SDK configuration. Create a file called `.env.local` in the project folder using these values:

```env
VITE_FIREBASE_API_KEY=your-apiKey
VITE_FIREBASE_AUTH_DOMAIN=your-authDomain
VITE_FIREBASE_PROJECT_ID=your-projectId
VITE_FIREBASE_APP_ID=your-appId
```

These are the web app configuration values, not a password or service-account key. The file is ignored by Git. For a deployed site, set the same values as build-time environment variables.

In the Firebase console, open **Firestore Database → Rules**, replace the existing rules with the contents of [firestore.rules](./firestore.rules), and publish them. These rules deliberately allow anyone to read, add, edit and delete books without signing in; they validate book fields but do not protect the data from abuse. An unlisted website is not private, and its Firebase configuration is visible to visitors. Do not use this setup for sensitive information.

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
| `npx firebase-tools@14.27.0 emulators:exec --project demo-book-club --only firestore "node --test src/firestoreBooks.test.js"` | Check shared storage and rules using a local emulator (requires Java) |
| `npm run build` | Create a production build in `dist` |
| `npm run preview` | Preview the production build locally |

## Firebase Hosting

The Firebase CLI can publish the Vite build to Firebase Hosting:

```sh
npx firebase-tools@14.27.0 login
npm run build
npx firebase-tools@14.27.0 deploy --only hosting --project YOUR_FIREBASE_PROJECT_ID
```

Replace `YOUR_FIREBASE_PROJECT_ID` with the project ID from the Firebase console. The hosting configuration serves client-side routes through `index.html`. The build embeds the Firebase web configuration, so build with the intended environment values. Local and deployed apps pointing at the same Firestore project share the same data; use a separate Firebase project for development if test edits should not affect the live list. Deploying only Hosting does not publish Firestore rules.

## Current limitations

This is a work in progress and is not yet hosted. Firestore has been configured and edits have been checked across two browser tabs. New setups still need Firebase configuration and published rules. There is no member authentication: anyone who discovers the database can change or delete books, even without the website link. Firebase's free Spark plan has usage limits; exceeding them can interrupt service.

On the first successful connection to a fresh database, the shared list is initialized with 99 bundled books: 85 suggestions, 13 past reads and one current read. It is not re-created if all books are later deleted. Existing browser-saved books are left untouched and are not automatically imported.

The bundled books already contain Open Library cover IDs (or `null` for no matching cover), so viewing them does not call the search API.

New books, or books whose title or author has changed, are searched when their cover is first displayed in the Reading List, Past Reads or final picker results. These searches send the title and author to Open Library and respect its one-search-per-second limit. The resulting ID, including a confirmed missing match, is saved with the book in Firestore and reused after refresh. Animation previews do not trigger searches. Search failures are not saved as missing matches, so they can be retried on a later visit.

Matching checks author aliases and coauthors, and prefers covers from matching English editions even when the work's main catalogue title is in another language. If search provides no cover, a verified edition's ISBN or Open Library edition ID is used to check its cover metadata. Sequels and boxed sets are not substituted for individual books.

Missing matches show "No matching cover"; failed searches or image downloads show "Could not load cover". Images still require a connection to Open Library. If Firestore cannot save a lookup, the app displays a storage error and the result will not survive refresh.

Meeting details are currently maintained in the app rather than through an editing screen.
