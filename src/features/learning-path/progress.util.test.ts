import type { ProgressWeek } from '@/features/learning-path/learning-path.type'
import { describe, expect, it } from 'vitest'
import { bandScale, progressSummary, trendOf } from './progress.util'

const week = (
  number: number,
  fluency: number | null,
  lexical = 5,
): ProgressWeek => ({
  number,
  startDate: '2026-12-21',
  criteria:
    fluency === null
      ? null
      : { fluency, lexical, grammar: 5, pronunciation: 5 },
  speechRateWpm: null,
  pausesPerMinute: null,
})
const fluencyOf = (item: ProgressWeek) => item.criteria?.fluency

describe('progress.util', () => {
  it('[AC30] compares the first and the last week that have a figure', () => {
    const weeks = [week(1, null), week(2, 4.5), week(3, null), week(4, 5.3)]
    expect(trendOf(weeks, fluencyOf)).toEqual({
      first: { number: 2, value: 4.5 },
      last: { number: 4, value: 5.3 },
      gain: 0.8,
    })
    expect(trendOf([week(1, null)], fluencyOf)).toBeNull()
  })

  it('[AC30] names the criterion that grew most', () => {
    expect(progressSummary([week(1, 4.5, 5), week(6, 5.3, 5.4)])).toEqual({
      title: 'Bạn nói trôi chảy hơn 0.8 band sau 6 tuần',
      lead: 'Từ 4.5 ở tuần 1 lên 5.3 ở tuần 6.',
    })
    expect(progressSummary([week(1, 5, 4), week(2, 5, 5)]).title).toBe(
      'Từ vựng của bạn tăng 1.0 band sau 2 tuần',
    )
  })

  it('[AC30] claims no progress without two weeks or without a gain', () => {
    expect(progressSummary([]).title).toBe('Tiến bộ của bạn')
    expect(progressSummary([week(1, 5)]).lead).toMatch(/điểm của hai tuần/)
    expect(progressSummary([week(1, 5), week(2, 4.5)]).lead).toMatch(
      /chưa cao hơn tuần 1/,
    )
  })

  it('leaves half a band above and below the figures', () => {
    expect(bandScale([4.6, 5.3, 5.5])).toEqual([4, 6])
  })
})
