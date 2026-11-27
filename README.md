# Colleague Book Club

A book club app built for a community I run, and a learning project that is growing beyond its original brief.

I developed the original app as my final project for a learning and development scheme at work. This standalone rebuild is a place for the club to collect suggestions, see what we're reading and look back at past books.

## What it does

- Browse, search and edit the shared reading list and past reads.
- See the current book and meeting details on the homepage.
- Pick three random books, with covers from Open Library.

Built with React, Vite, Firebase Cloud Firestore and the Open Library API.

## Running locally

You'll need Node.js, npm and a Firebase project with Firestore and a registered web app. Create `.env.local` in the project folder using the web app configuration from Firebase:

```env
VITE_FIREBASE_API_KEY=your-apiKey
VITE_FIREBASE_AUTH_DOMAIN=your-authDomain
VITE_FIREBASE_PROJECT_ID=your-projectId
VITE_FIREBASE_APP_ID=your-appId
```

In Firebase, publish the contents of [firestore.rules](./firestore.rules) under **Firestore Database → Rules**, then run:

```sh
npm install
npm run dev
```

Open the local address printed by Vite. The web configuration is included in the built app and is not an administrator credential.

## Things to know

- The first connection to a fresh database adds the 99 bundled books. Existing browser-saved books are left untouched and are not imported.
- There is no sign-in yet: anyone who finds the database can read, edit or delete books. An unlisted link is not privacy or security.
- Local and hosted versions using the same Firebase project share the same data. The free Spark plan has usage limits.
- This is a work in progress and isn't hosted yet. Meeting details are still maintained in the app.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the code |
| `node --test src/bookCovers.test.js` | Test cover matching |
| `npx firebase-tools@14.27.0 emulators:exec --project demo-book-club --only firestore "node --test src/firestoreBooks.test.js"` | Test Firestore locally (requires Java) |
| `npm run build` | Create a production build |

Firebase Hosting is configured in [firebase.json](./firebase.json). Build with the intended Firebase configuration before deploying.

See [TODO.md](./TODO.md) for what's planned next and [BOOK_CLUB_FLOW.md](./BOOK_CLUB_FLOW.md) for the planned review and voting flow.
