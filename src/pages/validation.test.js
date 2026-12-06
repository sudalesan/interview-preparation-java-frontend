import { describe, expect, it } from 'vitest'
import { validateTask } from '../components/TaskEditor'
import { validateProfile } from './Profile'
import { validateResumeFile } from './Resume'
import { validateGenerator } from './StudyPlanGenerator'

describe('study plan generator validation', () => {
  const base = { mode: 'date', targetDate: '2030-01-10', interviewId: '', hours: 2, subjectIds: [1], methods: ['READING'] }
  it('accepts a valid request', () => {
    expect(Object.values(validateGenerator(base, '2030-01-01')).every((e) => e === '')).toBe(true)
  })
  it('rejects past dates, missing subjects and methods, and silly hours', () => {
    expect(validateGenerator({ ...base, targetDate: '2029-12-31' }, '2030-01-01').target).toMatch(/after today/)
    expect(validateGenerator({ ...base, subjectIds: [] }, '2030-01-01').subjects).toMatch(/subject/)
    expect(validateGenerator({ ...base, methods: [] }, '2030-01-01').methods).toMatch(/method/)
    expect(validateGenerator({ ...base, hours: 0 }, '2030-01-01').hours).toMatch(/0.25/)
    expect(validateGenerator({ ...base, hours: 13 }, '2030-01-01').hours).toMatch(/12/)
  })
  it('requires an interview in interview mode', () => {
    expect(validateGenerator({ ...base, mode: 'interview', interviewId: '' }, '2030-01-01').target).toMatch(/Select an interview/)
  })
})

describe('resume file validation', () => {
  const file = (name, size) => ({ name, size })
  it('accepts a PDF under 5 MB', () => expect(validateResumeFile(file('cv.pdf', 1000))).toBe(''))
  it('rejects other types, empty and oversized files', () => {
    expect(validateResumeFile(file('cv.docx', 1000))).toMatch(/PDF/)
    expect(validateResumeFile(file('cv.pdf', 6 * 1024 * 1024))).toMatch(/5 MB/)
    expect(validateResumeFile(file('cv.pdf', 0))).toMatch(/empty/)
    expect(validateResumeFile(undefined)).toMatch(/Choose/)
  })
})

describe('profile and task validation', () => {
  it('validates the profile', () => {
    expect(validateProfile({ fullName: '', graduationYear: '', defaultStudyMinutes: 120 }).fullName).toMatch(/required/)
    expect(validateProfile({ fullName: 'A', graduationYear: '1900', defaultStudyMinutes: 120 }).graduationYear).toMatch(/1980/)
    expect(validateProfile({ fullName: 'A', graduationYear: '2027', defaultStudyMinutes: 5 }).defaultStudyMinutes).toMatch(/15/)
    expect(Object.values(validateProfile({ fullName: 'A', graduationYear: '', defaultStudyMinutes: 90 })).every((e) => e === '')).toBe(true)
  })
  it('keeps task dates inside the plan window', () => {
    const ok = { title: 'T', taskDate: '2030-01-05', durationMinutes: 30 }
    expect(Object.values(validateTask(ok, '2030-01-01', '2030-01-10')).every((e) => e === '')).toBe(true)
    expect(validateTask({ ...ok, taskDate: '2030-01-11' }, '2030-01-01', '2030-01-10').taskDate).toMatch(/between/)
    expect(validateTask({ ...ok, durationMinutes: 2 }, '2030-01-01', '2030-01-10').durationMinutes).toMatch(/5 to 720/)
  })
})
