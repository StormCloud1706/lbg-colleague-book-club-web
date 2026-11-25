import { useCallback, useRef, useState } from 'react'
import seedBooks from './data/books.json'
import { loadBooks, saveBooks } from './bookStorage.js'
import { bookCoverKey, COVER_LOOKUP_VERSION } from './bookCovers.js'

export function useBooks() {
  const [initial] = useState(() => {
    try {
      return { books: loadBooks(), error: '' }
    } catch (error) {
      console.error('Could not load the saved book list:', error)
      return { books: seedBooks, error: 'Could not load your saved books. The original list is shown; changes are disabled to protect your saved data.' }
    }
  })
  const [books, setBooks] = useState(initial.books)
  const booksRef = useRef(initial.books)
  const [error, setError] = useState(initial.error)

  const commit = useCallback((change) => {
    if (initial.error) return false
    try {
      const next = change(booksRef.current)
      saveBooks(next)
      booksRef.current = next
      setBooks(next)
      setError('')
      return true
    } catch (cause) {
      console.error('Could not save the book list:', cause)
      setError('Could not save your changes in this browser. Check your browser storage settings and try again.')
      return false
    }
  }, [initial.error])

  const setBookCover = useCallback((book, coverId) => {
    const current = booksRef.current.find((item) => item.id === book.id)
    // A lookup can finish after its book has been edited or deleted.
    if (!current || bookCoverKey(current) !== bookCoverKey(book) || current.coverId === coverId) return
    commit((list) => list.map((item) => item.id === book.id ? { ...item, coverId, coverLookupVersion: COVER_LOOKUP_VERSION } : item))
  }, [commit])

  return {
    books,
    error,
    setBookCover,
    addBook: (book) => commit((list) => [{ ...book, id: crypto.randomUUID() }, ...list]),
    updateBook: (book) => commit((list) => list.map((current) => {
      if (current.id !== book.id) return current
      const { coverId: _coverId, coverLookupVersion: _version, ...details } = book
      return bookCoverKey(current) === bookCoverKey(book)
        ? { ...book, coverId: current.coverId, coverLookupVersion: current.coverLookupVersion } : details
    })),
    deleteBook: (id) => commit((list) => list.filter((book) => book.id !== id)),
  }
}
