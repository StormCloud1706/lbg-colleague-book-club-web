import { initializeApp } from 'firebase/app'
import { collection, doc, getFirestore, onSnapshot, runTransaction } from 'firebase/firestore'
import seedBooks from './data/books.json' with { type: 'json' }
import { bookCoverKey, COVER_LOOKUP_VERSION } from './bookCovers.js'

export function createSharedBooks(database) {
  if (!database) {
    const config = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    }
    if (Object.values(config).some((value) => !value)) {
      throw new Error('Firebase web configuration is missing. Follow the setup instructions in the README.')
    }
    database = getFirestore(initializeApp(config))
  }

  const db = database
  const books = collection(db, 'books')
  const initialized = doc(db, 'bookClub', 'initialization')

  async function initialize() {
    await runTransaction(db, async (transaction) => {
      if ((await transaction.get(initialized)).exists()) return
      const refs = seedBooks.map((book) => doc(books, book.id))
      const existing = await Promise.all(refs.map((ref) => transaction.get(ref)))
      seedBooks.forEach((book, index) => {
        if (!existing[index].exists()) {
          transaction.set(refs[index], { ...book, sortOrder: seedBooks.length - index })
        }
      })
      transaction.set(initialized, { initialized: true })
    })
  }

  function subscribe(onBooks, onError) {
    return onSnapshot(books, (snapshot) => {
      const list = snapshot.docs.map((item) => item.data())
      list.sort((a, b) => b.sortOrder - a.sortOrder || a.id.localeCompare(b.id))
      onBooks(list)
    }, onError)
  }

  async function addBook(book) {
    const id = crypto.randomUUID()
    await runTransaction(db, async (transaction) => {
      const ref = doc(books, id)
      if ((await transaction.get(ref)).exists()) throw new Error('The new book already exists.')
      transaction.set(ref, { ...book, id, sortOrder: Date.now() })
    })
  }

  async function updateBook(book) {
    await runTransaction(db, async (transaction) => {
      const ref = doc(books, book.id)
      const snapshot = await transaction.get(ref)
      if (!snapshot.exists()) throw new Error('This book has been removed.')
      const current = snapshot.data()
      const { coverId: _coverId, coverLookupVersion: _version, sortOrder: _sortOrder, ...details } = book
      const cover = bookCoverKey(current) === bookCoverKey(book)
        ? Object.fromEntries(['coverId', 'coverLookupVersion'].filter((key) => key in current).map((key) => [key, current[key]]))
        : {}
      transaction.set(ref, { ...details, ...cover, sortOrder: current.sortOrder })
    })
  }

  async function deleteBook(id) {
    await runTransaction(db, async (transaction) => {
      const ref = doc(books, id)
      if (!(await transaction.get(ref)).exists()) throw new Error('This book has already been removed.')
      transaction.delete(ref)
    })
  }

  async function setBookCover(book, coverId) {
    await runTransaction(db, async (transaction) => {
      const ref = doc(books, book.id)
      const snapshot = await transaction.get(ref)
      if (!snapshot.exists()) return
      const current = snapshot.data()
      if (bookCoverKey(current) !== bookCoverKey(book) || current.coverId !== undefined) return
      transaction.update(ref, { coverId, coverLookupVersion: COVER_LOOKUP_VERSION })
    })
  }

  return { initialize, subscribe, addBook, updateBook, deleteBook, setBookCover }
}
