import { BandScore } from '@/components/shared/band-score'
import {
  CRITERIA,
  CRITERION_LABELS,
} from '@/features/learning-path/learning-path.constants'
import type { AttemptSummary } from '@/features/practice/attempt.type'

function titleOf(change: number): string {
  if (change === 0) return 'Lần này bằng điểm lần trước'
  const size = Math.abs(change).toFixed(1)
  return change > 0
    ? `Lần này hơn lần trước ${size} band`
    : `Lần này thấp hơn lần trước ${size} band`
}

interface AnswerHeadingProps {
  question: string
  summary?: AttemptSummary
  previous?: AttemptSummary
}

/** The band of an answer and, for a repeated question, how it moved since the time before. */
export function AnswerHeading({
  question,
  summary,
  previous,
}: AnswerHeadingProps) {
  const changeOf = (key: (typeof CRITERIA)[number] | 'overall') =>
    (summary?.[key] ?? 0) - (previous?.[key] ?? 0)
  const best = CRITERIA.toSorted((a, b) => changeOf(b) - changeOf(a))[0]

  return (
    <header className='flex items-center gap-5 sm:gap-7'>
      <BandScore
        value={summary?.overall}
        className='text-5xl leading-none sm:text-[52px]'
      />
      <div className='min-w-0 space-y-1'>
        <h1 className='text-xl font-bold tracking-tight text-balance sm:text-3xl'>
          {previous ? titleOf(changeOf('overall')) : 'Kết quả câu này'}
        </h1>
        {previous && (
          <p>
            Lần trước {previous.overall?.toFixed(1)}.
            {changeOf(best) > 0 &&
              ` ${CRITERION_LABELS[best]} tăng nhiều nhất, từ ${previous[best]?.toFixed(1)} lên ${summary?.[best]?.toFixed(1)}.`}
          </p>
        )}
        <p lang='en' className='text-muted-foreground'>
          {question}
        </p>
      </div>
    </header>
  )
}
