import { describe, expect, it } from 'vitest'
import { addDays, daysLeftText, minutesToText, percent, toDateTimeInput, toISODate } from './format'
import { hasErrors, validateEmail, validatePassword, validateRequired } from './validators'

describe('validators', () => {
  it('validates email addresses', () => {
    expect(validateEmail('')).toBe('Email is required')
    expect(validateEmail('plain')).toMatch(/valid/)
    expect(validateEmail('a@b')).toMatch(/valid/)
    expect(validateEmail(' a@example.com ')).toBe('')
  })

  it('enforces the same password rules as the server', () => {
    expect(validatePassword('')).toBe('Password is required')
    expect(validatePassword('Sh0rt!')).toMatch(/8 characters/)
    expect(validatePassword('alllowercase1!')).toMatch(/upper/)
    expect(validatePassword('ALLUPPERCASE1!')).toMatch(/lower/)
    expect(validatePassword('NoDigitsHere!!')).toMatch(/digit/)
    expect(validatePassword('NoSpecial12345')).toMatch(/special/)
    expect(validatePassword('Aa1!' + 'x'.repeat(70))).toMatch(/at most 72/)
    expect(validatePassword('Str0ng!Passw0rd')).toBe('')
  })

  it('reports whether any error is present', () => {
    expect(hasErrors({ a: '', b: '' })).toBe(false)
    expect(hasErrors({ a: '', b: 'x' })).toBe(true)
    expect(validateRequired('  ', 'Name')).toBe('Name is required')
  })
})

describe('format helpers', () => {
  it('formats durations', () => {
    expect(minutesToText(45)).toBe('45 min')
    expect(minutesToText(120)).toBe('2 h')
    expect(minutesToText(150)).toBe('2 h 30 min')
  })

  it('describes days left', () => {
    expect(daysLeftText(0)).toBe('Today')
    expect(daysLeftText(1)).toBe('Tomorrow')
    expect(daysLeftText(5)).toBe('In 5 days')
    expect(daysLeftText(-2)).toBe('2 days ago')
  })

  it('adds days across month boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('computes percentages safely', () => {
    expect(percent(1, 4)).toBe(25)
    expect(percent(1, 0)).toBe(0)
    expect(toDateTimeInput('2026-12-10T10:30:00')).toBe('2026-12-10T10:30')
  })
})
