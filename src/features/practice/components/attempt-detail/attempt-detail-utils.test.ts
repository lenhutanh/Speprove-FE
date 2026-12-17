import type {
  AttemptDetail,
  AttemptWordAssessment,
} from '@/features/practice/attempt.type'
import {
  getHighlightClass,
  getHighlightedIndexes,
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
