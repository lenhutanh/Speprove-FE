import type {
  AttemptDetail,
  AttemptEvaluationIssue,
  AttemptWordAssessment,
} from '@/features/practice/attempt.type'
import { describe, expect, it } from 'vitest'
import { segmentsOf, wordIndexAt, wordsOf } from './answer-marks'

const word = (
  wordIndex: number,
  accuracyScore = 100,
  errorType = 'None',
): AttemptWordAssessment => ({
  wordIndex,
  word: `w${wordIndex}`,
  accuracyScore,
  errorType,
})

const detailOf = (detail: Partial<AttemptDetail>) => detail as AttemptDetail

const soundMarks = (words: AttemptWordAssessment[]) =>
  segmentsOf('pronunciation', detailOf({ wordAssessments: words })).map(
    ({ mark }) => mark?.severity,
  )

describe('pronunciation marks', () => {
  it('[AC13] leaves a word of 80 or more alone, then goes from minor to major', () => {
    expect(soundMarks([word(0, 80), word(1, 79), word(2, 60)])).toEqual([
      undefined,
      'minor',
      'minor',
    ])
    expect(soundMarks([word(0, 59)])).toEqual(['major'])
  })

  it('[AC13] marks a word the recognizer calls wrong, whatever its score', () => {
    expect(soundMarks([word(0, 95, 'Mispronunciation')])).toEqual(['major'])
  })
})

describe('pauses', () => {
  const pauseMarks = (durations: number[]) =>
    segmentsOf(
      'fluency',
      detailOf({
        wordAssessments: durations.map((_, index) => word(index)),
        fluencyMetrics: {
          pauses: durations.map((duration, index) => ({
            startTime: index,
            endTime: index + duration,
            duration,
            afterWordIndex: index,
          })),
        },
      }),
    ).flatMap(({ mark }) => (mark ? [mark] : []))

  it('[AC13] shows only pauses of 0.5 seconds or more, and calls them long above 1 second', () => {
    const marks = pauseMarks([0.01, 0.49, 0.5, 1, 1.01])

    expect(marks.map(({ severity }) => severity)).toEqual([
      'minor',
      'minor',
      'major',
    ])
  })
})

describe('wording marks', () => {
  const issue = (
    startWordIndex: number,
    endWordIndex: number,
  ): AttemptEvaluationIssue => ({
    startWordIndex,
    endWordIndex,
    correction: 'better',
    severity: 'major',
  })
  const marked = (issues: AttemptEvaluationIssue[], firstIndex = 0) =>
    segmentsOf(
      'grammar',
      detailOf({
        wordAssessments: [0, 1, 2, 3].map((n) => word(n + firstIndex)),
        evaluation: { grammar: { issues } },
      }),
    ).map(({ words, mark }) => [words.length, mark?.severity])

  it('keeps the words of one issue together', () => {
    expect(marked([issue(1, 2)])).toEqual([
      [1, undefined],
      [2, 'major'],
      [1, undefined],
    ])
  })

  it('moves an issue that counts the words from 1', () => {
    expect(marked([issue(4, 4)])).toEqual([
      [1, undefined],
      [1, undefined],
      [1, undefined],
      [1, 'major'],
    ])
  })

  it('leaves out an issue without a place in the transcript', () => {
    expect(marked([{ reason: 'Too few linking words' }])).toHaveLength(4)
  })
})

describe('wordsOf', () => {
  it('cuts the transcript when the words were not assessed', () => {
    expect(wordsOf({ transcript: 'Well, it helps.' })).toEqual([
      { wordIndex: 0, word: 'Well', punctuationAfter: ',' },
      { wordIndex: 1, word: 'it', punctuationAfter: '' },
      { wordIndex: 2, word: 'helps', punctuationAfter: '.' },
    ])
  })
})

describe('wordIndexAt', () => {
  const timed = [
    { ...word(0), startTime: 0.4 },
    { ...word(1), startTime: 0.9 },
    word(2),
  ]

  it.each([
    [0.1, undefined],
    [0.4, 0],
    [0.89, 0],
    [5, 1],
  ])('[AC13] at %s seconds lights word %s', (seconds, index) => {
    expect(wordIndexAt(timed, seconds)).toBe(index)
  })
})
