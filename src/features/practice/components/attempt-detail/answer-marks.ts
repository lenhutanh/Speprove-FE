import type { Criterion } from '@/features/learning-path/learning-path.constants'
import type {
  AttemptDetail,
  AttemptEvaluationIssue,
  AttemptPause,
  AttemptWordAssessment,
} from '@/features/practice/attempt.type'

export const PRONUNCIATION_SCORE = {
  GOOD_FROM: 80,
  POOR_BELOW: 60,
} as const

export const PAUSE_SECONDS = {
  SHOW_FROM: 0.5,
  LONG_ABOVE: 1,
} as const

type Severity = 'minor' | 'major'

/** One thing to look at in the transcript, with what is needed to explain it. */
export type Mark = { severity: Severity } & (
  | { kind: 'sound'; word: AttemptWordAssessment }
  | { kind: 'wording'; said: string; issue: AttemptEvaluationIssue }
  | { kind: 'pause'; pause: AttemptPause }
)

/** A run of the transcript that is shown and pressed as one piece. */
export type Segment = {
  key: string
  words: AttemptWordAssessment[]
  mark?: Mark
}

export const wordsOf = ({
  wordAssessments,
  transcript,
}: Pick<AttemptDetail, 'wordAssessments' | 'transcript'>) =>
  wordAssessments?.length
    ? wordAssessments
    : (transcript?.match(/\S+/g) ?? []).map<AttemptWordAssessment>(
        (token, wordIndex) => {
          const [, word = token, punctuationAfter] =
            /^(.+?)([.,!?;:]*)$/.exec(token) ?? []
          return { wordIndex, word, punctuationAfter }
        },
      )

const textOf = (words: AttemptWordAssessment[]) =>
  words.map(({ word }) => word).join(' ')

function soundMark(word: AttemptWordAssessment): Mark | undefined {
  const isWrong = Boolean(word.errorType) && word.errorType !== 'None'
  const score = word.accuracyScore ?? PRONUNCIATION_SCORE.GOOD_FROM
  if (!isWrong && score >= PRONUNCIATION_SCORE.GOOD_FROM) return undefined

  const isMajor = isWrong || score < PRONUNCIATION_SCORE.POOR_BELOW
  return { kind: 'sound', severity: isMajor ? 'major' : 'minor', word }
}

function pauseSegments(
  words: AttemptWordAssessment[],
  { fluencyMetrics }: AttemptDetail,
): Segment[] {
  const pauses = (
    fluencyMetrics?.pauses ??
    fluencyMetrics?.longPauses ??
    []
  ).filter(({ duration }) => duration >= PAUSE_SECONDS.SHOW_FROM)
  const pauseAfter = new Map(pauses.map((item) => [item.afterWordIndex, item]))

  return words.flatMap((word) => {
    const pause = pauseAfter.get(word.wordIndex)
    const segment = { key: `${word.wordIndex}`, words: [word] }
    if (!pause) return [segment]

    const severity =
      pause.duration > PAUSE_SECONDS.LONG_ABOVE ? 'major' : 'minor'
    return [
      segment,
      {
        key: `pause-${word.wordIndex}`,
        words: [],
        mark: { kind: 'pause', severity, pause },
      },
    ]
  })
}

/** Some issues count the words from 1 instead of from the first index of the transcript. */
function wordRange(
  { startWordIndex, endWordIndex }: AttemptEvaluationIssue,
  indexes: Set<number>,
) {
  if (startWordIndex == null || endWordIndex == null) return undefined
  const shift = indexes.has(startWordIndex) ? 0 : 1
  return { from: startWordIndex - shift, to: endWordIndex - shift }
}

function wordingSegments(
  words: AttemptWordAssessment[],
  issues: AttemptEvaluationIssue[] = [],
): Segment[] {
  const indexes = new Set(words.map(({ wordIndex }) => wordIndex))
  const ranges = issues.flatMap((issue) => {
    const range = wordRange(issue, indexes)
    return range ? [{ ...range, issue }] : []
  })

  const segments: Segment[] = []
  let position = 0
  while (position < words.length) {
    const { wordIndex } = words[position]
    const range = ranges.find(
      ({ from, to }) => wordIndex >= from && wordIndex <= to,
    )
    if (!range) {
      segments.push({ key: `${wordIndex}`, words: [words[position]] })
      position += 1
      continue
    }

    const marked = words
      .slice(position)
      .filter((word) => word.wordIndex <= range.to)
    segments.push({
      key: `${wordIndex}`,
      words: marked,
      mark: {
        kind: 'wording',
        severity: range.issue.severity ?? 'minor',
        said: textOf(marked),
        issue: range.issue,
      },
    })
    position += marked.length
  }
  return segments
}

/** The transcript cut into pieces, with the marks of one criterion. */
export function segmentsOf(
  criterion: Criterion,
  detail: AttemptDetail,
): Segment[] {
  const words = wordsOf(detail)
  switch (criterion) {
    case 'fluency':
      return pauseSegments(words, detail)
    case 'pronunciation':
      return words.map((word) => ({
        key: `${word.wordIndex}`,
        words: [word],
        mark: soundMark(word),
      }))
    default:
      return wordingSegments(words, detail.evaluation?.[criterion]?.issues)
  }
}

/** The word being heard: the last one that has started. */
export const wordIndexAt = (
  words: AttemptWordAssessment[],
  seconds: number,
): number | undefined =>
  words.findLast(
    ({ startTime }) => startTime !== undefined && startTime <= seconds,
  )?.wordIndex
