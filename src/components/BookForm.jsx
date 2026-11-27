import { useState } from 'react'
import { X } from 'lucide-react'

export default function BookForm({ book, status, onSave, onClose, error }) {
  const [form, setForm] = useState(() => ({
    title: '', author: '', genre: '', secondaryGenre: '', contentWarnings: '',
    notes: '', status, ...book,
    rating: book?.rating ?? '', dateRead: book?.dateRead ?? '',
  }))
  const [saving, setSaving] = useState(false)
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    const saved = await onSave({
      ...form,
      title: form.title.trim(),
      author: form.author.trim(),
      genre: form.genre.trim(),
      secondaryGenre: form.secondaryGenre.trim(),
      notes: form.notes.trim(),
      contentWarnings: form.contentWarnings.trim(),
      rating: form.rating === '' ? null : Number(form.rating),
      dateRead: form.dateRead || null,
    })
    if (saved) onClose()
    else setSaving(false)
  }
  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (!saving && e.target === e.currentTarget) onClose() }}>
      <section className="book-form" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="book-form__heading">
          <h2 id="form-title">{book ? 'Edit book' : 'Add book'}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close" disabled={saving}><X size={20} /></button>
        </div>
        <form onSubmit={submit}>
          <div className="book-form__grid">
            <label>Title <input autoFocus required maxLength={200} pattern=".*\S.*" title="Enter a title" name="title" value={form.title} onChange={update} /></label>
            <label>Author <input required maxLength={200} pattern=".*\S.*" title="Enter an author" name="author" value={form.author} onChange={update} /></label>
            <label>Genre <input maxLength={200} name="genre" value={form.genre} onChange={update} /></label>
            <label>Secondary genre <input maxLength={200} name="secondaryGenre" value={form.secondaryGenre} onChange={update} /></label>
            <label>Status
              <select name="status" value={form.status} onChange={update}>
                <option value="suggested">Suggested</option><option value="current">Current read</option><option value="read">Read</option>
              </select>
            </label>
            {form.status === 'read' && <>
              <label>Club rating (0–5) <input type="number" min="0" max="5" step="0.01" name="rating" value={form.rating} onChange={update} /></label>
              <label>Date read <input type="date" name="dateRead" value={form.dateRead} onChange={update} /></label>
            </>}
            <label className="book-form__wide">Content warnings <textarea maxLength={5000} name="contentWarnings" rows="2" value={form.contentWarnings} onChange={update} /></label>
            <label className="book-form__wide">Notes <textarea maxLength={5000} name="notes" rows="4" value={form.notes} onChange={update} /></label>
          </div>
          {error && <p className="storage-error" role="alert">{error}</p>}
          <div className="book-form__actions">
            <button type="button" className="bookclub-button bookclub-button--quiet" onClick={onClose} disabled={saving}>Cancel</button>
            <button className="bookclub-button" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save book'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
