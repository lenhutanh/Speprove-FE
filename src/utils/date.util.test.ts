import { describe, expect, it } from 'vitest'
import {
  formatDate,
  formatDateRange,
  formatMoment,
  parseIsoDate,
  toIsoDate,
} from './date.util'

describe('date.util', () => {
  it('parses and formats ISO calendar dates without timezone drift', () => {
    expect(toIsoDate(parseIsoDate('2027-03-15')!)).toBe('2027-03-15')
    expect(parseIsoDate('2027-02-30')).toBeUndefined()
    expect(parseIsoDate('15/03/2027')).toBeUndefined()
    expect(parseIsoDate(null)).toBeUndefined()
  })

  describe('formatDate', () => {
    it('returns empty string for missing or invalid values', () => {
      expect(formatDate(undefined)).toBe('')
      expect(formatDate(null)).toBe('')
      expect(formatDate('')).toBe('')
      expect(formatDate('not-a-date')).toBe('')
    })

    it('formats valid ISO string and Date object', () => {
      const iso = '2026-03-15T00:00:00.000Z'
      const expected = new Date(iso).toLocaleDateString('vi-VN')
      expect(formatDate(iso)).toBe(expected)
      expect(formatDate(new Date(iso))).toBe(expected)
    })
  })

  describe('formatDateRange', () => {
    it('returns null when either boundary is missing or invalid', () => {
      expect(formatDateRange(undefined, '2026-03-31')).toBeNull()
      expect(formatDateRange('2026-01-01', undefined)).toBeNull()
      expect(formatDateRange('invalid', '2026-03-31')).toBeNull()
    })

    it('formats a valid date range with an en-dash', () => {
      const from = '2026-01-01T00:00:00.000Z'
      const to = '2026-03-31T00:00:00.000Z'
      expect(formatDateRange(from, to)).toBe(
        `${formatDate(from)} – ${formatDate(to)}`,
      )
    })
  })

  it.each([
    [new Date(2026, 11, 24, 10, 20), 'Hôm nay, 10:20'],
    [new Date(2026, 11, 23, 23, 5), 'Hôm qua, 23:05'],
    [new Date(2026, 11, 22, 8, 0), '22/12/2026, 08:00'],
  ])('names the day of %s', (date, text) => {
    expect(formatMoment(date, new Date(2026, 11, 24, 12))).toBe(text)
  })
})
