import { useEffect, useState } from 'react'
import { bookCoverKey, resolveBookCover } from '../bookCovers.js'
import './BookCover.css'

export default function BookCover({ book, onCoverResolved }) {
  const { id, title, author, coverId: savedCoverId } = book
  const lookupKey = bookCoverKey({ title, author })
  const [cover, setCover] = useState({ lookupKey: '', coverId: undefined, failed: false })

  useEffect(() => {
    if (savedCoverId !== undefined) return
    let active = true
    resolveBookCover({ title, author }).then((coverId) => {
      if (active) setCover({ lookupKey, coverId, failed: false })
      onCoverResolved({ id, title, author }, coverId)
    }).catch(() => {
      if (active) setCover({ lookupKey, coverId: undefined, failed: true })
    })
    return () => { active = false }
  }, [id, lookupKey, title, author, savedCoverId, onCoverResolved])

  const currentCover = cover.lookupKey === lookupKey ? cover : { coverId: undefined, failed: false }
  const coverId = savedCoverId !== undefined ? savedCoverId : currentCover.coverId
  const failed = currentCover.failed && currentCover.coverId === coverId
  if (failed || coverId === undefined || coverId === null) {
    const label = failed ? 'Could not load cover'
      : coverId === undefined ? 'Looking for cover' : 'No matching cover'
    return <div className="book-cover book-cover--placeholder" role="img" aria-label={`${label} for ${title} by ${author}`}>{label}</div>
  }

  const url = `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false`
  return (
    <img
      className="book-cover"
      src={url}
      alt={`Cover of ${title} by ${author}`}
      onError={() => {
        console.error(`Could not load the cover for "${title}": ${url}`)
        setCover({ lookupKey, coverId, failed: true })
      }}
    />
  )
}
