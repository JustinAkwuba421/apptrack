import { describe, it, expect } from 'vitest'
import {
  validateForm,
  filterAndSort,
  formatDate,
  emptyForm,
  getDueFollowUps,
  followUpLabel
} from '../utils'

const apps = [
  { id: 1, company: 'A', dateApplied: '2026-11-01', status: 'Applied' },
  { id: 2, company: 'B', dateApplied: '2026-11-15', status: 'Interview' },
  { id: 3, company: 'C', dateApplied: '2026-12-01', status: 'Applied' }
]

describe('validateForm (Story 1)', () => {
  it('requires company, title and date', () => {
    const errors = validateForm({ company: '', title: ' ', dateApplied: '' })
    expect(errors).toEqual(['Company is required', 'Job title is required', 'Date applied is required'])
  })

  it('accepts a complete form', () => {
    expect(validateForm({ ...emptyForm(), company: 'Target', title: 'Intern' })).toEqual([])
  })
})

describe('filterAndSort (Story 5)', () => {
  it('shows newest first by default', () => {
    expect(filterAndSort(apps).map((a) => a.company)).toEqual(['C', 'B', 'A'])
  })

  it('sorts oldest first', () => {
    expect(filterAndSort(apps, 'All', 'oldest').map((a) => a.company)).toEqual(['A', 'B', 'C'])
  })

  it('filters by status', () => {
    expect(filterAndSort(apps, 'Interview').map((a) => a.company)).toEqual(['B'])
  })

  it('"All" shows everything', () => {
    expect(filterAndSort(apps, 'All')).toHaveLength(3)
  })
})

describe('follow-up reminders (Story 6)', () => {
  const today = '2026-12-20'
  const withFollowUps = [
    { id: 1, company: 'A', followUpDate: '2026-12-18' },
    { id: 2, company: 'B', followUpDate: '2026-12-25' },
    { id: 3, company: 'C', followUpDate: null },
    { id: 4, company: 'D', followUpDate: '2026-12-20' },
    { id: 5, company: 'E', followUpDate: '2026-12-10' }
  ]

  it('shows only due and overdue follow-ups, most overdue first', () => {
    expect(getDueFollowUps(withFollowUps, today).map((a) => a.company)).toEqual(['E', 'A', 'D'])
  })

  it('labels how overdue a follow-up is', () => {
    expect(followUpLabel('2026-12-20', today)).toBe('due today')
    expect(followUpLabel('2026-12-19', today)).toBe('1 day overdue')
    expect(followUpLabel('2026-12-10', today)).toBe('10 days overdue')
    expect(followUpLabel('2026-12-22', today)).toBe('in 2 days')
  })
})

describe('formatDate', () => {
  it('formats a date for display', () => {
    expect(formatDate('2026-12-01')).toBe('Dec 1, 2026')
  })
})
