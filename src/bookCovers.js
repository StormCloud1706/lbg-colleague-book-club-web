const coverLookups = new Map()
let lookupQueue = Promise.resolve()
export const COVER_LOOKUP_VERSION = 2

function normalize(value) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
}

function normalizeTitle(value) {
  return normalize(value.replaceAll('&', ' and ')).replace(/^the /, '')
}

function matchesTitle(wanted, candidate) {
  return normalizeTitle(wanted) === normalizeTitle(candidate) ||
    (wanted.includes(':') && normalizeTitle(wanted.split(':')[0]) === normalizeTitle(candidate))
}

function normalizeAuthor(value) {
  return normalize(value).split(' ').sort().join(' ')
}

function authorNames(doc) {
  return [doc.author_name, doc.author_alternative_name].filter(Array.isArray).flat().filter((name) => typeof name === 'string')
}

function matchesAuthors(book, doc) {
  const names = authorNames(doc).map(normalizeAuthor)
  return book.author.split(/\s+(?:and|&)\s+/).every((name) => {
    const wanted = normalizeAuthor(name)
    return wanted && names.includes(wanted)
  })
}

function matchingEditions(book, docs) {
  return docs.filter((doc) => matchesAuthors(book, doc)).flatMap((work) =>
    (Array.isArray(work.editions?.docs) ? work.editions.docs : [])
      .filter((edition) => typeof edition.title === 'string' && matchesTitle(book.title, edition.title))
      .map((edition) => ({ edition, work })),
  )
}

function validCoverId(value) {
  return Number.isSafeInteger(value) && value > 0
}

export function bookCoverKey({ title, author }) {
  return `${normalize(title)}|${normalize(author)}`
}

export function findCoverId({ title, author }, docs) {
  const book = { title, author }
  const editions = matchingEditions(book, docs).filter(({ edition }) => validCoverId(edition.cover_i))
  const preferred = editions.find(({ edition }) => edition.language?.includes('eng')) ?? editions[0]
  if (preferred) return preferred.edition.cover_i
  const match = docs.find((doc) =>
    validCoverId(doc.cover_i) &&
    typeof doc.title === 'string' && matchesTitle(title, doc.title) &&
    matchesAuthors(book, doc),
  )
  return match?.cover_i ?? null
}

export function coverSearchParams(book) {
  const authors = book.author.split(/\s+(?:and|&)\s+/).map((name) => {
    const tokens = normalize(name).split(' ')
    const words = tokens.filter((token) => token.length > 1)
    const query = (words.length ? words : tokens).map((token) => JSON.stringify(token)).join(' AND ')
    return `(author:(${query}) OR author_alternative_name:(${query}))`
  }).join(' OR ')
  const title = normalizeTitle(book.title.split(':')[0]).split(' ').map((word) => JSON.stringify(word)).join(' AND ')
  return new URLSearchParams({
    q: `title:(${title}) AND (${authors})`,
    lang: 'en',
    fields: 'key,title,author_name,author_alternative_name,cover_i,editions,editions.key,editions.title,editions.cover_i,editions.isbn,editions.language',
    limit: '10',
  })
}

function requestJson(url, label) {
  const request = lookupQueue.then(() => fetch(url, { signal: AbortSignal.timeout(15000) }))
    .then((response) => {
      if (!response.ok) throw new Error(`Open Library ${label} failed: ${response.status}`)
      return response.json()
    })
  // Both search and ISBN metadata requests share Open Library's rate limit.
  const waitForNextLookup = () => new Promise((resolve) => setTimeout(resolve, 1100))
  lookupQueue = request.then(waitForNextLookup, waitForNextLookup)
  return request
}

async function findEditionCover(book, docs) {
  const candidates = new Map()
  for (const candidate of matchingEditions(book, docs)) {
    const isbn = Array.isArray(candidate.edition.isbn)
      ? candidate.edition.isbn.find((value) => typeof value === 'string' && /^(?:\d{13}|\d{9}[\dX])$/.test(value)) : undefined
    const olid = candidate.edition.key?.match(/^\/books\/(OL\d+M)$/)?.[1]
    const key = isbn ? `ISBN:${isbn}` : olid ? `OLID:${olid}` : null
    if (key) candidates.set(key, candidate)
  }
  if (!candidates.size) return null
  const params = new URLSearchParams({ bibkeys: [...candidates.keys()].join(','), format: 'json', jscmd: 'data' })
  const data = await requestJson(`https://openlibrary.org/api/books?${params}`, 'edition lookup')
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Open Library returned invalid edition metadata')
  for (const [key, { work }] of candidates) {
    const entry = data[key]
    if (!entry || typeof entry.title !== 'string' || !matchesTitle(book.title, entry.title)) continue
    if (Array.isArray(entry.authors) && entry.authors.length && !entry.authors.some(({ name }) =>
      typeof name === 'string' && authorNames(work).some((author) => normalizeAuthor(author) === normalizeAuthor(name)),
    )) continue
    for (const url of Object.values(entry.cover ?? {})) {
      const match = typeof url === 'string' && url.match(/^https?:\/\/covers\.openlibrary\.org\/b\/id\/(\d+)-[SML]\.jpg(?:\?.*)?$/)
      const coverId = match ? Number(match[1]) : null
      if (validCoverId(coverId)) return coverId
    }
  }
  return null
}

export function resolveBookCover(book) {
  const cacheKey = bookCoverKey(book)
  if (!coverLookups.has(cacheKey)) {
    const request = requestJson(`https://openlibrary.org/search.json?${coverSearchParams(book)}`, 'search')
      .then((data) => {
        if (!Array.isArray(data.docs)) throw new Error('Open Library returned an invalid search response')
        return findCoverId(book, data.docs) ?? findEditionCover(book, data.docs)
      })
      .catch((error) => {
        coverLookups.delete(cacheKey)
        console.error(`Could not look up the cover for "${book.title}":`, error)
        throw error
      })
    coverLookups.set(cacheKey, request)
  }
  return coverLookups.get(cacheKey)
}
