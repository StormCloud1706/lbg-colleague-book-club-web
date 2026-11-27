import { useCallback, useEffect, useRef, useState } from 'react'
import { createSharedBooks } from './firestoreBooks.js'

export function useBooks() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [unavailable, setUnavailable] = useState(false)
  const store = useRef(null)

  useEffect(() => {
    let active = true
    let unsubscribe
    Promise.resolve().then(() => {
      store.current ??= createSharedBooks()
      return store.current.initialize()
    }).then(() => {
      if (!active) return
      unsubscribe = store.current.subscribe((list) => {
        if (!active) return
        setBooks(list)
        setLoading(false)
      }, (cause) => {
        console.error('Could not read the shared book list:', cause)
        if (active) {
          setError('Could not load the shared book list. Check your connection and Firebase setup, then refresh.')
          setUnavailable(true)
          setLoading(false)
        }
      })
    }).catch((cause) => {
      console.error('Could not initialize the shared book list:', cause)
      if (active) {
        setError(cause instanceof Error && cause.message.startsWith('Firebase web configuration')
          ? cause.message
          : 'Could not connect to the shared book list. Check your connection and Firebase setup, then refresh.')
        setUnavailable(true)
        setLoading(false)
      }
    })
    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  const write = useCallback(async (action, ...args) => {
    try {
      if (!store.current) throw new Error('The shared book list is not configured.')
      await store.current[action](...args)
      if (action !== 'setBookCover') setError('')
      return true
    } catch (cause) {
      console.error('Could not update the shared book list:', cause)
      setError('Could not save your change to the shared book list. Check your connection and try again.')
      return false
    }
  }, [])

  const setBookCover = useCallback((book, coverId) => {
    void write('setBookCover', book, coverId)
  }, [write])

  return {
    books, loading, error, unavailable, setBookCover,
    addBook: (book) => write('addBook', book),
    updateBook: (book) => write('updateBook', book),
    deleteBook: (id) => write('deleteBook', id),
  }
}
