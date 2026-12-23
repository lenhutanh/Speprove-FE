import { describe, expect, it } from 'vitest'
import {
  forecastHref,
  isCurrentQuarter,
  newestFirst,
  practiceHref,
  quarterMonths,
} from './forecast.util'

describe('forecast.util', () => {
  it('names the four months of a quarter', () => {
    expect(quarterMonths({ quarter: 1, year: 2026 })).toBe(
      'Tháng 1 đến tháng 4',
    )
    expect(quarterMonths({ quarter: 3, year: 2026 })).toBe(
      'Tháng 9 đến tháng 12',
    )
  })

  it('knows the quarter of a day', () => {
    const lastDay = new Date(2026, 7, 31)
    expect(isCurrentQuarter({ quarter: 2, year: 2026 }, lastDay)).toBe(true)
    expect(isCurrentQuarter({ quarter: 3, year: 2026 }, lastDay)).toBe(false)
    expect(isCurrentQuarter({ quarter: 2, year: 2025 }, lastDay)).toBe(false)
  })

  it('puts the newest set first', () => {
    const sets = [
      { quarter: 3, year: 2025 },
      { quarter: 1, year: 2026 },
      { quarter: 2, year: 2026 },
    ]
    expect(sets.sort(newestFirst).map(({ quarter }) => quarter)).toEqual([
      2, 1, 3,
    ])
  })

  it('builds the links of a set and of a question', () => {
    const set = { id: 'f1', slug: 'quy-3-2026' }
    expect(forecastHref(set)).toBe('/forecast/quy-3-2026.f1')
    expect(forecastHref(set, { part: '2', unit: 'c1' })).toBe(
      '/forecast/quy-3-2026.f1?part=2&unit=c1',
    )
    expect(practiceHref('quy-3-2026.f1', 'q1')).toBe(
      '/forecast/quy-3-2026.f1/practice/q1',
    )
  })
})
