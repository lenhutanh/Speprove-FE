import type {
  AttemptDetail,
  AttemptWordAssessment,
} from '@/features/practice/attempt.type'
import {
  getHighlightClass,
  getHighlightedIndexes,
  getPauseIssues,
  isLongPause,
} from '@/features/practice/components/attempt-detail/attempt-detail-utils'
import { describe, expect, it } from 'vitest'

const word = (
  wordIndex: number,
  accuracyScore: number,
  errorType = 'None',
): AttemptWordAssessment => ({
  wordIndex,
  word: `w${wordIndex}`,
  accuracyScore,
  errorType,
})

describe('pronunciation highlight', () => {
  it('[AC13] leaves a word of 80 or more alone and marks a word below 80', () => {
    const words = [word(0, 80), word(1, 79), word(2, 100)]

    const indexes = getHighlightedIndexes(
      'pronunciation',
      words,
      {} as AttemptDetail,
    )

    expect([...indexes]).toEqual([1])
  })

  it('[AC13] colors 60 to 79 amber and below 60 red', () => {
    expect(getHighlightClass('pronunciation', word(0, 79))).toContain('amber')
    expect(getHighlightClass('pronunciation', word(0, 60))).toContain('amber')
    expect(getHighlightClass('pronunciation', word(0, 59))).toContain('red')
  })

  it('[AC13] colors a word the recognizer calls wrong red whatever its score', () => {
    expect(
      getHighlightClass('pronunciation', word(0, 95, 'Mispronunciation')),
    ).toContain('red')
    expect(
      getHighlightedIndexes(
        'pronunciation',
        [word(0, 95, 'Omission')],
        {} as AttemptDetail,
      ).has(0),
    ).toBe(true)
  })
})

describe('pauses', () => {
  it('[AC13] shows only pauses of 0.5 seconds or more', () => {
    const pauses = [0.01, 0.49, 0.5, 1.4].map((duration, index) => ({
      startTime: index,
      endTime: index + duration,
      duration,
      afterWordIndex: index,
    }))

    const shown = getPauseIssues({ pauses } as AttemptDetail['fluencyMetrics'])

    expect(shown.map((pause) => pause.duration)).toEqual([0.5, 1.4])
  })

  it('[AC13] calls a pause long only above 1 second, for the marker and the time badge alike', () => {
    expect(isLongPause(1)).toBe(false)
    expect(isLongPause(1.01)).toBe(true)
    expect(isLongPause(undefined)).toBe(false)
  })
})
