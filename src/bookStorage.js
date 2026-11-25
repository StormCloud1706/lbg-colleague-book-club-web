import seedBooks from './data/books.json'
import { bookCoverKey, COVER_LOOKUP_VERSION } from './bookCovers.js'

const STORAGE_KEY = 'colleague-book-club:books'

export function loadBooks() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) return seedBooks
  const books = JSON.parse(saved)
  if (!Array.isArray(books)) throw new Error('Saved book list is not an array.')
  const seedById = new Map(seedBooks.map((book) => [book.id, book]))
  return books.map((book) => {
    const seed = seedById.get(book.id)
    if ((book.coverId === undefined || book.coverId === null) && seed && bookCoverKey(book) === bookCoverKey(seed)) {
      return { ...book, coverId: seed.coverId, coverLookupVersion: COVER_LOOKUP_VERSION }
    }
    if (book.coverId === null && book.coverLookupVersion !== COVER_LOOKUP_VERSION) {
      const { coverId: _coverId, coverLookupVersion: _version, ...details } = book
      return details
    }
    return book
  })
}

export function saveBooks(books) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books))
}
