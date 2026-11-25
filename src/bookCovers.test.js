import assert from 'node:assert/strict'
import test from 'node:test'
import { findCoverId, resolveBookCover } from './bookCovers.js'

test('matches title punctuation variants without choosing another author', () => {
  const book = { title: 'The Christmas Murder Game', author: 'Alexandra Benedict' }
  assert.equal(findCoverId(book, [
    { title: 'The Christmas Murder Game', author_name: ['Another Author'], cover_i: 1 },
    { title: 'Christmas Murder Game', author_name: ['Alexandra Benedict'], cover_i: 2 },
  ]), 2)
  assert.equal(findCoverId({ title: 'Daisy Jones and The Six', author: 'Taylor Jenkins Reid' }, [
    { title: 'Daisy Jones & The Six', author_name: ['Taylor Jenkins Reid'], cover_i: 3 },
  ]), 3)
  assert.equal(findCoverId(book, [
    { title: book.title, author_name: [book.author] },
    { title: book.title, author_name: [book.author], cover_i: -1 },
    { title: book.title, author_name: ['Another Author'], cover_i: 4 },
  ]), null)
})

test('prefers a matching English edition over a translated work cover', () => {
  const book = { title: 'Before the Coffee Gets Cold', author: 'Toshikazu Kawaguchi' }
  const work = {
    title: '\u30b3\u30fc\u30d2\u30fc\u304c\u51b7\u3081\u306a\u3044\u3046\u3061\u306b',
    author_name: ['\u5ddd\u53e3\u4fca\u548c'],
    author_alternative_name: ['Kawaguchi, Toshikazu'],
    cover_i: 1,
    editions: { docs: [
      { title: book.title, cover_i: 2, language: ['fre'] },
      { title: book.title, cover_i: 3, language: ['eng'] },
    ] },
  }
  assert.equal(findCoverId(book, [work]), 3)
  assert.equal(findCoverId(book, [{ ...work, editions: { docs: [
    { title: 'Before the Coffee Gets Cold: Tales from the Cafe', cover_i: 4, language: ['eng'] },
  ] } }]), null)
})

test('matches coauthors and reversed author names but not sequels or boxed sets', () => {
  assert.equal(findCoverId({ title: 'The Courage to Be Disliked', author: 'Ichiro Kishimi and Fumitake Koga' }, [{
    title: 'Original title', author_name: ['Ichir\u014d Kishimi', 'Fumitake Koga'],
    editions: { docs: [{ title: 'The Courage to Be Disliked', cover_i: 5, language: ['eng'] }] },
  }]), 5)
  const book = { title: 'The Three-Body Problem', author: 'Liu Cixin' }
  const authors = { author_name: ['\u5218\u6148\u6b23'], author_alternative_name: ['Cixin Liu'] }
  assert.equal(findCoverId(book, [{
    ...authors, title: 'Original title',
    editions: { docs: [{ title: 'The Three-Body Problem', cover_i: 6, language: ['eng'] }] },
  }]), 6)
  assert.equal(findCoverId(book, [
    { ...authors, title: "Death's End (The Three-Body Problem Series Book 3)", cover_i: 7 },
    { ...authors, title: 'Three-Body Problem Series', cover_i: 8 },
  ]), null)
})

test('requests the work key needed for English edition expansion', async (t) => {
  const book = { title: 'Runtime Edition Test', author: 'Test Author' }
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url) => {
    const fields = new URL(url).searchParams.get('fields').split(',')
    return { ok: true, json: async () => ({ docs: [{
      title: 'Original title', author_name: [book.author],
      editions: { docs: fields.includes('key') ? [{ title: book.title, cover_i: 99, language: ['eng'] }] : [] },
    }] }) }
  })
  assert.equal(await resolveBookCover(book), 99)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('uses verified edition ISBN metadata when search has no cover ID', async (t) => {
  const book = { title: 'ISBN Edition Test', author: 'Test Author' }
  const fetchMock = t.mock.method(globalThis, 'fetch', async (url) => {
    if (new URL(url).pathname === '/search.json') return {
      ok: true, json: async () => ({ docs: [{
        title: 'Original title', author_name: [book.author],
        editions: { docs: [{ title: book.title, isbn: ['9781529029581'], language: ['eng'] }] },
      }] }),
    }
    return { ok: true, json: async () => ({
      'ISBN:9781529029581': { title: book.title, authors: [{ name: book.author }], cover: {
        medium: 'https://covers.openlibrary.org/b/id/321-M.jpg',
      } },
    }) }
  })
  assert.equal(await resolveBookCover(book), 321)
  assert.equal(await resolveBookCover(book), 321)
  assert.equal(fetchMock.mock.callCount(), 2)
})

test('does not accept ISBN metadata for the wrong author', async (t) => {
  const book = { title: 'Wrong ISBN Metadata Test', author: 'Test Author' }
  t.mock.method(globalThis, 'fetch', async (url) => new URL(url).pathname === '/search.json' ? {
    ok: true, json: async () => ({ docs: [{
      title: book.title, author_name: [book.author],
      editions: { docs: [{ title: book.title, isbn: ['9781529029581'] }] },
    }] }),
  } : {
    ok: true, json: async () => ({
      'ISBN:9781529029581': { title: book.title, authors: [{ name: 'Different Author' }], cover: {
        medium: 'https://covers.openlibrary.org/b/id/999-M.jpg',
      } },
    }),
  })
  assert.equal(await resolveBookCover(book), null)
})

test('does not cache an edition metadata failure as a missing cover', async (t) => {
  const book = { title: 'Failed Edition Test', author: 'Test Author' }
  t.mock.method(console, 'error', () => {})
  let editionAttempts = 0
  t.mock.method(globalThis, 'fetch', async (url) => new URL(url).pathname === '/search.json' ? {
    ok: true, json: async () => ({ docs: [{
      title: book.title, author_name: [book.author],
      editions: { docs: [{ title: book.title, isbn: ['9781529029581'] }] },
    }] }),
  } : ++editionAttempts === 1 ? { ok: false, status: 503 } : {
    ok: true, json: async () => ({
      'ISBN:9781529029581': { title: book.title, authors: [{ name: book.author }], cover: {
        medium: 'https://covers.openlibrary.org/b/id/654-M.jpg',
      } },
    }),
  })
  await assert.rejects(resolveBookCover(book), /edition lookup failed: 503/)
  assert.equal(await resolveBookCover(book), 654)
})

test('shares concurrent lookups and reuses a successful result', async (t) => {
  const book = { title: 'Concurrent Lookup Test', author: 'Test Author' }
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ docs: [{ title: book.title, author_name: [book.author], cover_i: 123 }] }),
  }))
  const first = resolveBookCover(book)
  const second = resolveBookCover(book)
  assert.equal(first, second)
  assert.deepEqual(await Promise.all([first, second]), [123, 123])
  assert.equal(await resolveBookCover(book), 123)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('reuses a confirmed missing match', async (t) => {
  const book = { title: 'Missing Lookup Test', author: 'Test Author' }
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => ({
    ok: true,
    json: async () => ({ docs: [] }),
  }))
  assert.equal(await resolveBookCover(book), null)
  assert.equal(await resolveBookCover(book), null)
  assert.equal(fetchMock.mock.callCount(), 1)
})

test('retries failed searches rather than caching them as missing covers', async (t) => {
  const book = { title: 'Failed Lookup Test', author: 'Test Author' }
  t.mock.method(console, 'error', () => {})
  let attempts = 0
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => {
    attempts++
    return attempts === 1 ? { ok: false, status: 503 } : {
      ok: true,
      json: async () => ({ docs: [{ title: book.title, author_name: [book.author], cover_i: 456 }] }),
    }
  })
  await assert.rejects(resolveBookCover(book), /search failed: 503/)
  assert.equal(await resolveBookCover(book), 456)
  assert.equal(fetchMock.mock.callCount(), 2)
})
