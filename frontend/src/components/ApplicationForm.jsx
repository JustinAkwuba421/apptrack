import { useState } from 'react'
import { STATUSES, emptyForm, toForm, validateForm } from '../utils'

// Form for adding a new application or editing an existing one
export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial ? toForm(initial) : emptyForm())
  const [errors, setErrors] = useState([])
  const [saving, setSaving] = useState(false)

  const isEditing = Boolean(initial)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const problems = validateForm(form)
    setErrors(problems)
    if (problems.length) return

    setSaving(true)
    try {
      await onSave(form)
      if (!isEditing) setForm(emptyForm())
    } catch (err) {
      setErrors([err.message])
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Edit application' : 'Add an application'}</h2>

      {errors.length > 0 && (
        <ul className="errors">
          {errors.map((err) => <li key={err}>{err}</li>)}
        </ul>
      )}

      <div className="form-grid">
        <label>
          Company *
          <input name="company" value={form.company} onChange={handleChange} placeholder="e.g. Target" />
        </label>
        <label>
          Job title *
          <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Software Engineering Intern" />
        </label>
        <label>
          Date applied *
          <input type="date" name="dateApplied" value={form.dateApplied} onChange={handleChange} />
        </label>
        <label>
          Status
          <select name="status" value={form.status} onChange={handleChange}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>
          Follow-up reminder (optional)
          <input type="date" name="followUpDate" value={form.followUpDate} onChange={handleChange} />
        </label>
        <label>
          Job link
          <input name="link" value={form.link} onChange={handleChange} placeholder="https://..." />
        </label>
        <label className="full">
          Notes
          <textarea name="notes" value={form.notes} onChange={handleChange} rows="2" />
        </label>
      </div>

      <div className="form-actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving...' : isEditing ? 'Save changes' : 'Add application'}
        </button>
        {isEditing && <button type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}
