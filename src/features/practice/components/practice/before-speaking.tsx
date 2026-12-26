'use client'

import { BandScore } from '@/components/shared/band-score'
import { Button } from '@/components/ui/button'
import {
  CRITERIA,
  CRITERION_TIPS,
} from '@/features/learning-path/learning-path.constants'
import { ATTEMPT_STATUS } from '@/features/practice/attempt.constants'
import { useAttemptQuery } from '@/features/practice/attempt.query'
import type {
  AttemptDetail,
  AttemptListItem,
  AttemptSummary,
} from '@/features/practice/attempt.type'
import { useGetVocabularyQuery } from '@/features/vocabulary/vocabulary.query'
import { Link } from '@/i18n/navigation'

const SUGGESTED_WORDS = 5

/** What the examiner wrote about the lowest criterion, else a general tip. */
function toImprove(
  summary: AttemptSummary,
  evaluation: AttemptDetail['evaluation'],
): string | null {
  const [lowest] = CRITERIA.filter((key) => summary[key] != null).toSorted(
    (a, b) => summary[a]! - summary[b]!,
  )
  if (!lowest) return null
  return evaluation?.[lowest]?.limitations?.at(0) ?? CRITERION_TIPS[lowest]
}

function LastAnswer({
  answer,
  href,
}: {
  answer: AttemptListItem
  href: string
}) {
  const { data, isPending } = useAttemptQuery(answer.id)
  const improve =
    answer.summary &&
    !isPending &&
    toImprove(answer.summary, data?.data.evaluation)

  return (
    <div className='flex flex-wrap items-center gap-x-4 gap-y-1'>
      <p className='min-w-0 flex-[1_1_16rem]'>
        Lần gần nhất <BandScore value={answer.summary?.overall} />.{' '}
        <span className='text-muted-foreground'>{improve}</span>
      </p>
      <Button asChild variant='link' className='h-11 px-0'>
        <Link href={href}>Xem bài đó</Link>
      </Button>
    </div>
  )
}

interface BeforeSpeakingProps {
  questionId: string
  answers?: AttemptListItem[]
  /** An answer whose result stands under the question already */
  shownBelowId: string | null
  answerHref: (attemptId: string) => string
  onOpenWords: () => void
}

/** Help before the next answer: how the last one went, and a few words to use. */
export function BeforeSpeaking({
  questionId,
  answers,
  shownBelowId,
  answerHref,
  onOpenWords,
}: BeforeSpeakingProps) {
  const words =
    useGetVocabularyQuery(questionId, undefined, SUGGESTED_WORDS).data?.data ??
    []
  const latest = answers?.find(
    ({ status, summary }) =>
      status === ATTEMPT_STATUS.DONE && summary?.overall != null,
  )
  const last = latest?.id === shownBelowId ? undefined : latest
  if (!last && words.length === 0) return null

  return (
    <section
      aria-label='Trước khi nói'
      className='bg-card mt-6 space-y-3 rounded-xl border px-5 py-4 text-[15px]'
    >
      {last && <LastAnswer answer={last} href={answerHref(last.id)} />}
      {words.length > 0 && (
        <div>
          <h2 className='font-semibold'>Từ có thể dùng</h2>
          <ul className='mt-1.5 space-y-1'>
            {words.slice(0, SUGGESTED_WORDS).map(({ id, text, meaning }) => (
              <li key={id}>
                <span lang='en' className='font-medium'>
                  {text}
                </span>
                <span className='text-muted-foreground'>: {meaning}</span>
              </li>
            ))}
          </ul>
          <Button variant='link' className='h-11 px-0' onClick={onOpenWords}>
            Xem thêm từ vựng
          </Button>
        </div>
      )}
    </section>
  )
}
