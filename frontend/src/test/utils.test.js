import { describe, it, expect } from 'vitest'
import { validateForm, filterAndSort, formatDate, emptyForm } from '../utils'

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

describe('formatDate', () => {
  it('formats a date for display', () => {
    expect(formatDate('2026-12-01')).toBe('Dec 1, 2026')
  })
})
