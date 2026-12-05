import { describe, expect, it } from 'vitest'
import {
  isValidBooking,
  isValidEmail,
  readBookings,
  readDemoUser,
  readTheme,
  sanitizeText,
  writeBookings,
  writeDemoUser,
  writeTheme,
} from '../utils/storage'
import {
  CATALOGUE_PREVIEW,
  CITY_NAMES,
  getAreaNames,
  getSortedProfessionals,
  getWorkerInitials,
  matchingCategories,
} from '../utils/catalog'

describe('storage & sanitization helpers', () => {
  it('sanitizes control characters, whitespace, and enforces max length', () => {
    expect(sanitizeText('  Hello\u0000 World  ', 10)).toBe('Hello Worl')
    expect(sanitizeText(null)).toBe('')
  })

  it('validates email addresses accurately', () => {
    expect(isValidEmail('krishna@example.com')).toBe(true)
    expect(isValidEmail('invalid-email')).toBe(false)
    expect(isValidEmail('a@b.c')).toBe(false)
  })

  it('persists and falls back theme safely', () => {
    expect(readTheme()).toBe('dark')
    writeTheme('light')
    expect(readTheme()).toBe('light')
    localStorage.setItem('servly-theme', 'unexpected')
    expect(readTheme()).toBe('dark')
  })

  it('validates stored demo user and rejects malformed JSON', () => {
    sessionStorage.setItem('servly-demo-user', '{broken')
    expect(readDemoUser()).toBeNull()

    writeDemoUser({ name: 'Krishna Mishra', email: 'krishna@example.com' })
    expect(readDemoUser()).toEqual({ name: 'Krishna Mishra', email: 'krishna@example.com' })
  })

  it('filters out invalid booking records from sessionStorage', () => {
    const valid = {
      id: '1',
      workerName: 'Arjun Verma',
      service: 'Electrician',
      city: 'Lucknow',
      area: 'Indira Nagar',
      when: 'Earliest available visit',
      hours: '1',
      total: 199,
    }
    expect(isValidBooking(valid)).toBe(true)
    expect(isValidBooking({ id: '2', total: -5 })).toBe(false)

    sessionStorage.setItem('servly-demo-bookings', JSON.stringify([valid, { bad: true }]))
    expect(readBookings()).toEqual([valid])

    writeBookings([valid, { bad: true }])
    expect(readBookings()).toHaveLength(1)
  })
})

describe('catalog helpers', () => {
  it('exposes sorted cities, areas, and starting prices', () => {
    expect(CITY_NAMES).toHaveLength(11)
    expect(getAreaNames('Lucknow').length).toBeGreaterThan(0)
    expect(getAreaNames('NonExistent')).toEqual([])
    expect(CATALOGUE_PREVIEW).toHaveLength(12)
  })

  it('groups matching categories with travel fee and sorts professionals', () => {
    const sampleWorkers = [
      { name: 'A', service: 'Electrician', fee: 199, experience: 6 },
      { name: 'B', service: 'Electrician', fee: 149, experience: 4 },
      { name: 'C', service: 'Plumber', fee: 179, experience: 5 },
    ]
    const cats = matchingCategories(sampleWorkers, 'elect', 49)
    expect(cats).toEqual([{ name: 'Electrician', count: 2, startingCost: 198 }])

    const byPrice = getSortedProfessionals(sampleWorkers, 'Electrician', 'price')
    expect(byPrice.map((w) => w.name)).toEqual(['B', 'A'])

    const byExp = getSortedProfessionals(sampleWorkers, 'Electrician', 'experience')
    expect(byExp.map((w) => w.name)).toEqual(['A', 'B'])

    expect(getWorkerInitials('Arjun Verma')).toBe('AV')
  })
})
