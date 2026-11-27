import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initializeApp, deleteApp } from 'firebase/app'
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDocs, getFirestore,
  setDoc, terminate, writeBatch,
} from 'firebase/firestore'
import { createSharedBooks } from './firestoreBooks.js'

test('shared books initialize once, support edits, and enforce rules', { timeout: 20000 }, async () => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8089', 'Run this test using the Firestore emulator')
  const app = initializeApp({ projectId: 'demo-book-club', apiKey: 'demo' })
  const secondApp = initializeApp({ projectId: 'demo-book-club', apiKey: 'demo' }, 'second-client')
  const db = getFirestore(app)
  const secondDb = getFirestore(secondApp)
  connectFirestoreEmulator(db, '127.0.0.1', 8089)
  connectFirestoreEmulator(secondDb, '127.0.0.1', 8089)
  const store = createSharedBooks(db)
  const secondStore = createSharedBooks(secondDb)
  const books = collection(db, 'books')
  const list = async () => (await getDocs(books)).docs.map((item) => item.data())

  try {
    await Promise.all([store.initialize(), secondStore.initialize()])
    assert.equal((await list()).length, 99)

    const book = {
      title: 'A new book', author: 'An author', genre: '', secondaryGenre: '',
      contentWarnings: '', notes: '', status: 'suggested', rating: null, dateRead: null,
    }
    await store.addBook(book)
    const added = (await list()).find((item) => item.title === book.title)
    assert.ok(added)
    await store.updateBook({ ...added, title: 'A renamed book' })
    await store.setBookCover(added, 123)
    const renamed = (await list()).find((item) => item.id === added.id)
    assert.equal(renamed.title, 'A renamed book')
    assert.equal(renamed.coverId, undefined)
    await store.setBookCover(renamed, 456)
    assert.equal((await list()).find((item) => item.id === added.id).coverId, 456)
    await store.deleteBook(added.id)
    await store.setBookCover(renamed, 789)
    await assert.rejects(store.updateBook(renamed))
    assert.equal((await list()).length, 99)

    await assert.rejects(setDoc(doc(books, 'invalid'), { id: 'invalid' }))
    await assert.rejects(deleteDoc(doc(db, 'bookClub', 'initialization')))
    await assert.rejects(setDoc(doc(db, 'other', 'document'), { value: true }))

    const snapshot = await getDocs(books)
    const batch = writeBatch(db)
    snapshot.docs.forEach((item) => batch.delete(item.ref))
    await batch.commit()
    await store.initialize()
    assert.equal((await list()).length, 0)
  } finally {
    await terminate(db)
    await terminate(secondDb)
    await deleteApp(app)
    await deleteApp(secondApp)
  }
})
