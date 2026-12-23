import { describe, expect, it } from 'vitest'
import {
  buildProfileChanges,
  daysUntilExam,
  parseIsoDate,
  toIsoDate,
} from './account.util'

describe('account.util', () => {
  it('parses and formats ISO calendar dates without timezone drift', () => {
    const date = parseIsoDate('2027-03-15')
    expect(date).toBeDefined()
    expect(toIsoDate(date!)).toBe('2027-03-15')
    expect(parseIsoDate('2027-02-30')).toBeUndefined()
    expect(parseIsoDate(null)).toBeUndefined()
  })

  it('[AC10] calculates days left until exam date and returns null when passed', () => {
    const now = new Date(2026, 11, 23, 18, 30)
    expect(daysUntilExam('2026-12-23', now)).toBe(0)
    expect(daysUntilExam('2026-12-30', now)).toBe(7)
    expect(daysUntilExam('2026-12-22', now)).toBeNull()
    expect(daysUntilExam(null, now)).toBeNull()
  })

  it('[AC8] sends only changed fields and converts cleared phone to null', () => {
    const user = {
      fullName: 'Learner',
      phone: '+84912345678',
      targetBand: 7,
      examDate: '2027-03-15',
    }

    expect(
      buildProfileChanges(
        {
          fullName: 'Learner',
          avatarId: undefined,
          phone: '+84 912 345 678',
          targetBand: '7',
          examDate: '2027-03-15',
        },
        user,
      ),
    ).toEqual({})

    expect(
      buildProfileChanges(
        {
          fullName: 'Learner',
          avatarId: undefined,
          phone: '   ',
          targetBand: '7.5',
          examDate: null,
        },
        user,
      ),
    ).toEqual({ phone: null, targetBand: 7.5, examDate: null })

    expect(
      buildProfileChanges(
        {
          fullName: 'Learner',
          avatarId: undefined,
          phone: '+84912345678',
          targetBand: '__none__',
          examDate: '2027-03-15',
        },
        user,
      ),
    ).toEqual({ targetBand: null })
  })
})
