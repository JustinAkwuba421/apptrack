export const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected']

// Today's date as YYYY-MM-DD in the user's own time zone
export function todayLocal() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export const emptyForm = () => ({
  company: '',
  title: '',
  dateApplied: todayLocal(),
  link: '',
  notes: '',
  status: 'Applied',
  followUpDate: ''
})

// Fills in blanks so form inputs never get null values
export const toForm = (app) => ({
  ...emptyForm(),
  ...app,
  link: app.link || '',
  notes: app.notes || '',
  followUpDate: app.followUpDate || ''
})

// Whole days between two YYYY-MM-DD dates (b - a)
export function daysBetween(a, b) {
  const toUtc = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((toUtc(b) - toUtc(a)) / 86400000)
}

// Story 6: follow-ups that are due today or overdue, most overdue first
export function getDueFollowUps(applications, today = todayLocal()) {
  return applications
    .filter((app) => app.followUpDate && app.followUpDate <= today)
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate))
}

// "due today", "1 day overdue", "3 days overdue", "in 2 days"
export function followUpLabel(followUpDate, today = todayLocal()) {
  const diff = daysBetween(today, followUpDate)
  if (diff === 0) return 'due today'
  if (diff < 0) return `${-diff} day${diff === -1 ? '' : 's'} overdue`
  return `in ${diff} day${diff === 1 ? '' : 's'}`
}

// Story 1: company, title and date are required
export function validateForm(form) {
  const errors = []
  if (!form.company || !form.company.trim()) errors.push('Company is required')
  if (!form.title || !form.title.trim()) errors.push('Job title is required')
  if (!form.dateApplied) errors.push('Date applied is required')
  return errors
}

// Story 5: filter by status ("All" shows everything) and sort by date
export function filterAndSort(applications, status = 'All', sort = 'newest') {
  const filtered = status === 'All'
    ? applications
    : applications.filter((app) => app.status === status)

  return [...filtered].sort((a, b) => {
    const byDate = a.dateApplied.localeCompare(b.dateApplied) || a.id - b.id
    return sort === 'oldest' ? byDate : -byDate
  })
}

// Turns "2026-12-01" into "Dec 1, 2026"
export function formatDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}
